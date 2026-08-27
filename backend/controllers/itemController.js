const crypto = require("crypto");
const Item = require("../models/Item");
const User = require("../models/User");
const { upload, saveUploadedFiles } = require("../middleware/upload");
const { extractFeatures, findMatchingItems } = require('../services/imageService');
const mongoose = require("mongoose");

const getEncryptionKey = () => {
  const rawKey = process.env.CHAT_ENCRYPTION_KEY;
  if (!rawKey) {
    throw new Error(
      "CHAT_ENCRYPTION_KEY environment variable is required but not set.",
    );
  }
  return crypto.createHash("sha256").update(rawKey).digest();
};

const ENCRYPTION_KEY = getEncryptionKey();
const ALGORITHM = "aes-256-gcm";

function encrypt(text) {
  if (!text) return "";
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

function decrypt(encryptedData) {
  if (!encryptedData) return "";
  const [ivHex, authTagHex, encryptedText] = encryptedData.split(":");
  if (!ivHex || !authTagHex || !encryptedText) return "";
  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encryptedText, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

// ----------------------------------------------
// createItem
// ----------------------------------------------
const createItem = async (req, res) => {
  try {
    const { idempotencyKey } = req.body;

    if (idempotencyKey) {
      const existing = await Item.findOne({ idempotencyKey });
      if (existing) {
        return res.status(200).json({
          success: true,
          data: existing,
          message: "Item already reported (previous request succeeded).",
        });
      }
    }

    const itemData = JSON.parse(JSON.stringify(req.body));
    if (req.files && req.files.length) {
      const savedAttachments = saveUploadedFiles(req.files);
      if (itemData.status === "lost") {
        itemData.verificationAttachments = savedAttachments;
      } else if (itemData.status === "found") {
        itemData.finderAttachments = savedAttachments;
      }
    }

    if (!idempotencyKey) {
      itemData.idempotencyKey = new mongoose.Types.ObjectId().toString();
    }

    const newItem = await Item.create(itemData);

    setImmediate(async () => {
      try {
        const attachments = itemData.status === 'lost'
          ? itemData.verificationAttachments
          : itemData.finderAttachments;

        if (attachments && attachments.length > 0 && attachments[0]?.path) {
          console.log(`⏳ Background AI for item ${newItem._id}...`);
          const result = await extractFeatures(attachments[0].path);

          // ✅ DIRECT SAVE – NO PADDING
          await Item.findByIdAndUpdate(newItem._id, {
            imageVector: result.vector,          // 608 dims
            clipVector: result.clipVector,       // 512 dims 
            colorVector: result.colorVector,     // 96 dims 
            detectedCategory: result.detectedCategory || 'unknown',
            categoryGroup: result.categoryGroup || 'other',
            categoryConfidence: result.categoryConfidence || 0
          });

          console.log(`✅ AI features updated for item ${newItem._id}`);
        }
      } catch (feError) {
        console.error('⚠️ Background AI warning:', feError.message);
      }
    });

    res.status(201).json({ success: true, data: newItem });
  } catch (error) {
    console.error("createItem error:", error);
    if (error.code === 11000 && error.keyPattern?.idempotencyKey) {
      const existing = await Item.findOne({ idempotencyKey: req.body.idempotencyKey });
      return res.status(200).json({
        success: true,
        data: existing,
        message: "Item already reported (concurrent request).",
      });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// getAllItems
// ----------------------------------------------

const getAllItems = async (req, res) => {
  try {
    const userId = req.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const search = req.query.search || '';
    const status = req.query.status || 'all';
    const filter = req.query.filter || 'overview';
    const returnedFilter = req.query.returnedFilter || 'all';
    const rejectedFilter = req.query.rejectedFilter || 'all';
    const handoverFilter = req.query.handoverFilter || 'received';

    const skip = (page - 1) * limit;
    const andConditions = [];

    // ------------------ STATUS FILTER ------------------
    if (status !== 'all') {
      andConditions.push({ status });
    }

    // ------------------ SEARCH FILTER ------------------
    if (search) {
      andConditions.push({
        $or: [
          { title: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } }
        ]
      });
    }

    // ------------------ FILTER LOGIC ------------------
    if (filter === 'my-items') {
      andConditions.push(
        { reportedBy: userId },
        {
          $or: [
            { 'finderClaims.0': { $exists: true } },
            { 'claimantClaims.0': { $exists: true } }
          ]
        }
      );
    }
    else if (filter === 'my-reported') {
      andConditions.push({ reportedBy: userId });
    }
    else if (filter === 'my-claims') {
      andConditions.push({
        $or: [
          { 'finderClaims.userId': userId },
          { 'claimantClaims.userId': userId }
        ]
      });
    }
    else if (filter === 'new-reported') {
      andConditions.push(
        { reportedBy: { $ne: userId } },
        { isReturned: false },
        {
          $nor: [
            { finderClaims: { $elemMatch: { userId: userId } } },
            { claimantClaims: { $elemMatch: { userId: userId } } }
          ]
        }
      );
    }
    else if (filter === 'pending') {
      andConditions.push(
        { isReturned: false },
        {
          $or: [
            {
              $and: [
                { reportedBy: userId },
                {
                  $or: [
                    { 'finderClaims.claimStatus': 'pending' },
                    { 'claimantClaims.claimStatus': 'pending' }
                  ]
                }
              ]
            },
            {
              $or: [
                { 'finderClaims.userId': userId, 'finderClaims.claimStatus': 'pending' },
                { 'claimantClaims.userId': userId, 'claimantClaims.claimStatus': 'pending' }
              ]
            }
          ]
        }
      );
    }
    else if (filter === 'approved') {
      andConditions.push({ isReturned: true });
      if (returnedFilter === 'to-me') {
        andConditions.push({
          $or: [
            { status: 'lost', reportedBy: userId },
            { status: 'found', 'claimantClaims': { $elemMatch: { userId: userId, claimStatus: 'approved' } } }
          ]
        });
      } else if (returnedFilter === 'by-me') {
        andConditions.push({
          $or: [
            { status: 'lost', 'finderClaims': { $elemMatch: { userId: userId, handoverRequestStatus: 'approved' } } },
            { status: 'found', reportedBy: userId }
          ]
        });
      } else if (returnedFilter === 'others') {
        andConditions.push({
          $nor: [
            { status: 'lost', reportedBy: userId },
            { status: 'found', 'claimantClaims': { $elemMatch: { userId: userId, claimStatus: 'approved' } } },
            { status: 'lost', 'finderClaims': { $elemMatch: { userId: userId, handoverRequestStatus: 'approved' } } },
            { status: 'found', reportedBy: userId }
          ]
        });
      }
    }
    else if (filter === 'rejected') {
      // ✅ EXCLUDE returned items so only unresolved rejections appear
      andConditions.push({ isReturned: false });

      if (rejectedFilter === 'by-me') {
        // Items where user (owner) rejected a claim (finder or claimant)
        andConditions.push(
          { reportedBy: userId },
          {
            $or: [
              { finderClaims: { $elemMatch: { claimStatus: 'rejected' } } },
              { claimantClaims: { $elemMatch: { claimStatus: 'rejected' } } }
            ]
          }
        );
      } else if (rejectedFilter === 'by-other') {
        // Items where user's own claim (finder or claimant) was rejected
        andConditions.push({
          $or: [
            { finderClaims: { $elemMatch: { userId: userId, claimStatus: 'rejected' } } },
            { claimantClaims: { $elemMatch: { userId: userId, claimStatus: 'rejected' } } }
          ]
        });
      } else { // 'all'
        andConditions.push({
          $or: [
            {
              $and: [
                { reportedBy: userId },
                {
                  $or: [
                    { finderClaims: { $elemMatch: { claimStatus: 'rejected' } } },
                    { claimantClaims: { $elemMatch: { claimStatus: 'rejected' } } }
                  ]
                }
              ]
            },
            {
              $or: [
                { finderClaims: { $elemMatch: { userId: userId, claimStatus: 'rejected' } } },
                { claimantClaims: { $elemMatch: { userId: userId, claimStatus: 'rejected' } } }
              ]
            }
          ]
        });
      }
    }
    else if (filter === 'review-handover') {
      if (handoverFilter === 'received') {
        andConditions.push({
          finderClaims: {
            $elemMatch: {
              userId: userId,
              handoverRequestStatus: { $in: ["pending", "approved", "rejected"] }
            }
          }
        });
      } else if (handoverFilter === 'sent') {
        andConditions.push({
          reportedBy: userId,
          finderClaims: {
            $elemMatch: {
              handoverRequestStatus: { $in: ["pending", "approved", "rejected"] }
            }
          }
        });
      } else { // 'all'
        andConditions.push({
          $or: [
            {
              finderClaims: {
                $elemMatch: {
                  userId: userId,
                  handoverRequestStatus: { $in: ["pending", "approved", "rejected"] }
                }
              }
            },
            {
              reportedBy: userId,
              finderClaims: {
                $elemMatch: {
                  handoverRequestStatus: { $in: ["pending", "approved", "rejected"] }
                }
              }
            }
          ]
        });
      }
    }
    // Build the final query
    const query = andConditions.length > 0 ? { $and: andConditions } : {};

    // Count and fetch
    const totalCount = await Item.countDocuments(query);
    let items = await Item.find(query)
      .populate('reportedBy', 'name email contact cnic')
      .populate('finderClaims.userId', 'name email contact cnic')
      .populate('claimantClaims.userId', 'name email contact cnic')
      .populate('claimedBy', 'name email contact cnic')
      .populate('handoverRequest.requesterId', 'name email contact cnic')
      .populate('deliveryReceipt.uploadedBy', 'name')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit);

    // ------------------ PRIORITY SORTING (per user) ------------------
    const computePriority = (item, userId) => {
      if (!userId) return new Date(item.createdAt).getTime();
      const reporterId = item.reportedBy?._id || item.reportedBy;
      if (!reporterId) return new Date(item.createdAt).getTime();
      const isReporter = reporterId.toString() === userId.toString();
      let maxTime = new Date(item.createdAt).getTime();

      const consider = (timestamp) => {
        if (timestamp) {
          const t = new Date(timestamp).getTime();
          if (t > maxTime) maxTime = t;
        }
      };

      const processClaim = (claim) => {
        const claimUserId = claim.userId?._id || claim.userId;
        if (!claimUserId) return;
        if (!isReporter && claimUserId.toString() !== userId.toString()) return;
        consider(claim.submittedAt);
        consider(claim.respondedAt);
        if (claim.handoverRequest) {
          consider(claim.handoverRequest.requestedAt);
          consider(claim.handoverRequest.respondedAt);
        }
      };

      if (item.finderClaims) item.finderClaims.forEach(processClaim);
      if (item.claimantClaims) item.claimantClaims.forEach(processClaim);

      // Private messages
      if (item.privateMessages) {
        const reporterIdStr = reporterId.toString();
        const userIdStr = userId.toString();
        for (const thread of item.privateMessages) {
          const participants = thread.participants.map(p => p._id || p);
          const participantIds = participants.map(id => id.toString());
          if (participantIds.includes(reporterIdStr) && participantIds.includes(userIdStr)) {
            consider(thread.lastUpdated);
          }
        }
      }

      // Delivery receipt
      if (item.deliveryReceipt && item.deliveryReceipt.uploadedAt) {
        const parties = [reporterId.toString()];
        if (item.status === 'lost') {
          const approvedFinder = item.finderClaims?.find(c => c.claimStatus === 'approved' && c.handoverRequestStatus === 'approved');
          if (approvedFinder) {
            const finderId = approvedFinder.userId?._id || approvedFinder.userId;
            if (finderId) parties.push(finderId.toString());
          }
        } else if (item.status === 'found') {
          const approvedClaimant = item.claimantClaims?.find(c => c.claimStatus === 'approved');
          if (approvedClaimant) {
            const claimantId = approvedClaimant.userId?._id || approvedClaimant.userId;
            if (claimantId) parties.push(claimantId.toString());
          }
        }
        if (parties.includes(userId.toString())) {
          consider(item.deliveryReceipt.uploadedAt);
        }
      }
      return maxTime;
    };

    items = items.map(item => {
      const obj = item.toObject();
      obj._priority = computePriority(obj, userId);
      return obj;
    });
    items.sort((a, b) => b._priority - a._priority);
    items = items.map(({ _priority, ...rest }) => rest);

    // ------------------ PROOF HELPER FIELDS ------------------
    const itemsWithComputed = items.map(item => {
      const obj = item;
      if (userId && obj.status === 'lost' && obj.finderClaims) {
        const hasFinderClaim = obj.finderClaims.some((c) => {
          const claimUserId = c.userId?._id || c.userId;
          return claimUserId && claimUserId.toString() === userId.toString();
        });
        if (hasFinderClaim) {
          obj.proofForFinder = {
            verificationQuestion: obj.verificationQuestion,
            verificationAttachments: obj.verificationAttachments,
          };
        }
      }
      if (userId && obj.status === 'found' && obj.claimantClaims) {
        const hasClaimantClaim = obj.claimantClaims.some((c) => {
          const claimUserId = c.userId?._id || c.userId;
          return claimUserId && claimUserId.toString() === userId.toString();
        });
        if (hasClaimantClaim) {
          obj.proofForClaimant = {
            finderDescription: obj.finderDescription,
            finderAttachments: obj.finderAttachments,
          };
        }
      }
      return obj;
    });

    res.status(200).json({
      success: true,
      data: itemsWithComputed,
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error('getAllItems error:', error);
    res.status(500).json({ success: false, message: 'Fetch failed.' });
  }
};

// ----------------------------------------------
// getSingleItem
// ----------------------------------------------
const getSingleItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate("reportedBy", "name email contact cnic")
      .populate("finderClaims.userId", "name email contact cnic")
      .populate("claimantClaims.userId", "name email contact cnic");
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    }
    const userId = req.userId;
    const obj = item.toObject();

    // For lost items: if current user has ANY finder claim, show owner's proof
    if (userId && obj.status === "lost" && obj.finderClaims) {
      const hasFinderClaim = obj.finderClaims.some((c) => {
        const claimUserId = c.userId?._id || c.userId;
        return claimUserId && claimUserId.toString() === userId.toString();
      });
      if (hasFinderClaim) {
        obj.proofForFinder = {
          verificationQuestion: obj.verificationQuestion,
          verificationAttachments: obj.verificationAttachments,
        };
      }
    }

    // For found items: if current user has ANY claimant claim, show finder's proof
    if (userId && obj.status === "found" && obj.claimantClaims) {
      const hasClaimantClaim = obj.claimantClaims.some((c) => {
        const claimUserId = c.userId?._id || c.userId;
        return claimUserId && claimUserId.toString() === userId.toString();
      });
      if (hasClaimantClaim) {
        obj.proofForClaimant = {
          finderDescription: obj.finderDescription,
          finderAttachments: obj.finderAttachments,
        };
      }
    }

    res.status(200).json({ success: true, data: obj });
  } catch (error) {
    console.error("getSingleItem error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// updateItemReport
// ----------------------------------------------
const updateItemReport = async (req, res) => {
  try {
    const {
      itemId,
      title,
      description,
      category,
      location,
      status,
      verificationQuestion,
      finderDescription,
      verificationAttachmentsToKeep,
      finderAttachmentsToKeep,
      editIdempotencyKey,
    } = req.body;

    if (editIdempotencyKey) {
      const existing = await Item.findOne({ editIdempotencyKey });
      if (existing) {
        return res.status(200).json({
          success: true,
          data: existing,
          message: "Item already updated (idempotent).",
        });
      }
    }

    if (!description || description.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Description cannot be empty.",
      });
    }

    const updateData = {
      title,
      description,
      category,
      location,
      status,
      editIdempotencyKey,
    };

    if (verificationQuestion !== undefined)
      updateData.verificationQuestion = verificationQuestion;
    if (finderDescription !== undefined)
      updateData.finderDescription = finderDescription;

    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });

    const MAX_TOTAL_FILES = 10;
    let existingAttachments = [];
    if (status === "lost") {
      if (verificationAttachmentsToKeep) {
        const keepIds = JSON.parse(verificationAttachmentsToKeep);
        existingAttachments = item.verificationAttachments.filter((att) =>
          keepIds.includes(att._id.toString()),
        );
      } else {
        existingAttachments = item.verificationAttachments;
      }
    } else {
      if (finderAttachmentsToKeep) {
        const keepIds = JSON.parse(finderAttachmentsToKeep);
        existingAttachments = item.finderAttachments.filter((att) =>
          keepIds.includes(att._id.toString()),
        );
      } else {
        existingAttachments = item.finderAttachments;
      }
    }
    const newFilesCount = req.files ? req.files.length : 0;
    if (existingAttachments.length + newFilesCount > MAX_TOTAL_FILES) {
      return res.status(400).json({
        success: false,
        message: `Total files cannot exceed ${MAX_TOTAL_FILES}. You already have ${existingAttachments.length} files.`,
      });
    }

    if (verificationAttachmentsToKeep) {
      const keepIds = JSON.parse(verificationAttachmentsToKeep);
      updateData.verificationAttachments = item.verificationAttachments.filter(
        (att) => keepIds.includes(att._id.toString()),
      );
    }
    if (finderAttachmentsToKeep) {
      const keepIds = JSON.parse(finderAttachmentsToKeep);
      updateData.finderAttachments = item.finderAttachments.filter((att) =>
        keepIds.includes(att._id.toString()),
      );
    }

    if (req.files && req.files.length) {
      const newAttachments = saveUploadedFiles(req.files);
      if (status === "lost") {
        updateData.verificationAttachments = [
          ...(updateData.verificationAttachments ||
            item.verificationAttachments),
          ...newAttachments,
        ];
      } else if (status === "found") {
        updateData.finderAttachments = [
          ...(updateData.finderAttachments || item.finderAttachments),
          ...newAttachments,
        ];
      }
    }

    let updated;
    try {
      updated = await Item.findByIdAndUpdate(itemId, updateData, {
        returnDocument: "after",
        runValidators: true,
      });
    } catch (updateError) {
      if (
        updateError.code === 11000 &&
        updateError.keyPattern?.editIdempotencyKey
      ) {
        const alreadyUpdated = await Item.findById(itemId);
        return res.status(200).json({
          success: true,
          data: alreadyUpdated,
          message: "Item already updated (concurrent request).",
        });
      }
      throw updateError;
    }

    setImmediate(async () => {
      try {
        const allAttachments = status === 'lost'
          ? updateData.verificationAttachments || item.verificationAttachments
          : updateData.finderAttachments || item.finderAttachments;

        if (allAttachments && allAttachments.length > 0 && allAttachments[0]?.path) {
          console.log(`⏳ Background AI update for item ${itemId}...`);
          const result = await extractFeatures(allAttachments[0].path);

          // ✅ DIRECT SAVE – NO PADDING
          await Item.findByIdAndUpdate(itemId, {
            imageVector: result.vector,
            clipVector: result.clipVector,
            colorVector: result.colorVector,
            detectedCategory: result.detectedCategory || 'unknown',
            categoryGroup: result.categoryGroup || 'other',
            categoryConfidence: result.categoryConfidence || 0
          });

          console.log(`✅ AI features updated for item ${itemId}`);
        }
      } catch (feError) {
        console.error('⚠️ Background AI update warning:', feError.message);
      }
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.editIdempotencyKey) {
      const alreadyUpdated = await Item.findById(itemId);
      return res.status(200).json({
        success: true,
        data: alreadyUpdated,
        message: "Item already updated (concurrent request).",
      });
    }
    console.error("updateItemReport error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// notifyOwner (finder claim)
// ----------------------------------------------
// In itemController.js – notifyOwner function
const notifyOwner = async (req, res) => {
  try {
    const { itemId, userId, description } = req.body;
    const attachments = saveUploadedFiles(req.files);
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.status !== "lost")
      return res
        .status(400)
        .json({ success: false, message: "Only lost items can be found." });

    const existingClaim = item.finderClaims.find(
      (c) => c.userId.toString() === userId,
    );
    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: "You have already submitted a claim for this item.",
      });
    }

    item.finderClaims.push({
      userId,
      description: description || "I found this item. Please verify.",
      attachments,
      submittedAt: new Date(),
      claimStatus: "pending",
    });
    item.hasNewOwnerAction = true;
    await item.save();

    // --- NEW: Fetch full item with populations and add helper field ---
    const updatedItem = await Item.findById(itemId)
      .populate("reportedBy", "name email contact cnic")
      .populate("finderClaims.userId", "name email contact cnic");

    // Add a field that the frontend can use to show ownership proof to the finder
    updatedItem._doc.proofForFinder = {
      verificationQuestion: updatedItem.verificationQuestion,
      verificationAttachments: updatedItem.verificationAttachments,
    };

    res.status(200).json({
      success: true,
      message: "Finder claim submitted. Owner will review.",
      data: updatedItem, // send back the full item
    });
  } catch (error) {
    console.error("notifyOwner error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// approveFinderClaim
// ----------------------------------------------
const approveFinderClaim = async (req, res) => {
  try {
    const { itemId, userId, finderUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId)
      return res
        .status(403)
        .json({ success: false, message: "Only owner can approve claims." });
    const claim = item.finderClaims.find(
      (c) => c.userId.toString() === finderUserId,
    );
    if (!claim)
      return res
        .status(404)
        .json({ success: false, message: "Claim not found." });
    if (claim.claimStatus !== "pending")
      return res
        .status(400)
        .json({ success: false, message: "Claim not pending." });
    claim.claimStatus = "approved";
    claim.respondedAt = new Date();
    item.hasNewClaimerAction = true;
    await item.save();
    res.status(200).json({
      success: true,
      message: "Claim approved. Now you can request handover.",
    });
  } catch (error) {
    console.error("approveFinderClaim error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// rejectFinderClaim
// ----------------------------------------------
const rejectFinderClaim = async (req, res) => {
  try {
    const { itemId, userId, finderUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId)
      return res
        .status(403)
        .json({ success: false, message: "Only owner can reject claims." });
    const claim = item.finderClaims.find(
      (c) => c.userId.toString() === finderUserId,
    );
    if (!claim)
      return res
        .status(404)
        .json({ success: false, message: "Claim not found." });
    if (claim.claimStatus !== "pending")
      return res
        .status(400)
        .json({ success: false, message: "Claim not pending." });
    claim.claimStatus = "rejected";
    claim.respondedAt = new Date();
    item.hasNewClaimerAction = true;
    await item.save();
    res.status(200).json({ success: true, message: "Claim rejected." });
  } catch (error) {
    console.error("rejectFinderClaim error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// reverseFinderRejection
// ----------------------------------------------
const reverseFinderRejection = async (req, res) => {
  try {
    const { itemId, userId, finderUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId)
      return res
        .status(403)
        .json({ success: false, message: "Only owner can reverse rejection." });
    const claim = item.finderClaims.find(
      (c) => c.userId.toString() === finderUserId,
    );
    if (!claim)
      return res
        .status(404)
        .json({ success: false, message: "Claim not found." });
    if (claim.claimStatus !== "rejected")
      return res
        .status(400)
        .json({ success: false, message: "No rejected claim." });
    claim.claimStatus = "pending";
    claim.respondedAt = new Date();
    item.hasNewClaimerAction = true;
    await item.save();
    res.status(200).json({
      success: true,
      message: "Rejection reversed. Claim pending again.",
    });
  } catch (error) {
    console.error("reverseFinderRejection error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// requestHandoverToFinder
// ----------------------------------------------
// itemController.js – modified requestHandoverToFinder
const requestHandoverToFinder = async (req, res) => {
  try {
    const { itemId, userId, finderUserId, proofDescription } = req.body;
    const attachments = saveUploadedFiles(req.files);
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId)
      return res
        .status(403)
        .json({ success: false, message: "Only owner can request handover." });
    const finderClaim = item.finderClaims.find(
      (c) => c.userId.toString() === finderUserId,
    );
    if (!finderClaim)
      return res
        .status(404)
        .json({ success: false, message: "Finder claim not found." });
    // ✅ Allow if status is 'none' OR 'rejected'
    if (
      finderClaim.handoverRequestStatus !== "none" &&
      finderClaim.handoverRequestStatus !== "rejected"
    ) {
      return res.status(400).json({
        success: false,
        message: "Handover request already pending or approved.",
      });
    }
    // Reset/replace handover request
    finderClaim.handoverRequestStatus = "pending";
    finderClaim.handoverRequest = {
      proofDescription: proofDescription || "",
      proofAttachments: attachments,
      requestedAt: new Date(),
    };
    item.hasNewClaimerAction = true;
    await item.save();

    // Return updated item so frontend can refresh instantly
    const updatedItem = await Item.findById(itemId)
      .populate("reportedBy", "name email contact cnic")
      .populate("finderClaims.userId", "name email contact cnic")
      .populate("claimantClaims.userId", "name email contact cnic");
    res.status(200).json({
      success: true,
      message: "Handover request sent to finder.",
      data: updatedItem,
    });
  } catch (error) {
    console.error("requestHandoverToFinder error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// respondToHandover
// ----------------------------------------------
const respondToHandover = async (req, res) => {
  try {
    const { itemId, userId, action } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    const finderClaim = item.finderClaims.find(
      (c) => c.userId.toString() === userId,
    );
    if (!finderClaim)
      return res
        .status(403)
        .json({ success: false, message: "No claim found for this user." });
    if (finderClaim.handoverRequestStatus !== "pending")
      return res
        .status(400)
        .json({ success: false, message: "No pending handover request." });
    if (action === "approve") {
      finderClaim.handoverRequestStatus = "approved";
      item.isReturned = true;
      item.hasNewOwnerAction = true;
    } else if (action === "reject") {
      finderClaim.handoverRequestStatus = "rejected";
      item.hasNewOwnerAction = true;
    } else {
      return res
        .status(400)
        .json({ success: false, message: "Invalid action." });
    }
    finderClaim.handoverRequest.respondedAt = new Date();
    await item.save();
    res.status(200).json({ success: true, message: `Handover ${action}d.` });
  } catch (error) {
    console.error("respondToHandover error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// reverseHandoverRejection
// ----------------------------------------------
const reverseHandoverRejection = async (req, res) => {
  try {
    const { itemId, userId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    const finderClaim = item.finderClaims.find(
      (c) => c.userId.toString() === userId,
    );
    if (!finderClaim)
      return res
        .status(403)
        .json({ success: false, message: "No claim found." });
    if (finderClaim.handoverRequestStatus !== "rejected")
      return res
        .status(400)
        .json({ success: false, message: "No rejected handover request." });
    finderClaim.handoverRequestStatus = "pending";
    item.hasNewOwnerAction = true;
    await item.save();
    res.status(200).json({
      success: true,
      message: "Rejection reversed. Handover request pending again.",
    });
  } catch (error) {
    console.error("reverseHandoverRejection error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// cancelHandoverRequest
// ----------------------------------------------
// In itemController.js – replace the existing cancelHandoverRequest with:
const cancelHandoverRequest = async (req, res) => {
  try {
    const { itemId, userId, finderUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Only owner can cancel handover request.",
      });
    }
    const finderClaim = item.finderClaims.find(
      (c) => c.userId.toString() === finderUserId,
    );
    if (!finderClaim)
      return res
        .status(404)
        .json({ success: false, message: "Finder claim not found." });
    if (finderClaim.handoverRequestStatus !== "pending") {
      return res.status(400).json({
        success: false,
        message: "No pending handover request to cancel.",
      });
    }
    finderClaim.handoverRequestStatus = "none";
    finderClaim.handoverRequest = {
      proofDescription: "",
      proofAttachments: [],
      requestedAt: null,
      respondedAt: null,
    };
    item.hasNewClaimerAction = true;
    await item.save();

    // Return updated item so frontend can refresh instantly
    const updatedItem = await Item.findById(itemId)
      .populate("reportedBy", "name email contact cnic")
      .populate("finderClaims.userId", "name email contact cnic")
      .populate("claimantClaims.userId", "name email contact cnic");
    res.status(200).json({
      success: true,
      message: "Handover request cancelled.",
      data: updatedItem,
    });
  } catch (error) {
    console.error("cancelHandoverRequest error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// ----------------------------------------------
// submitClaim (claimant claim)
// ----------------------------------------------
// In itemController.js – submitClaim function
const submitClaim = async (req, res) => {
  try {
    const { itemId, userId, description } = req.body;
    const attachments = saveUploadedFiles(req.files);

    // Check if item exists
    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }
    if (item.status !== "found") {
      return res.status(400).json({ success: false, message: "Only found items can be claimed." });
    }

    // Check for existing claim
    const existingClaim = item.claimantClaims.find(
      (c) => c.userId.toString() === userId,
    );
    if (existingClaim) {
      return res.status(400).json({
        success: false,
        message: "You have already submitted a claim for this item.",
      });
    }

    if (!item.description || item.description.trim() === "") {
      return res.status(400).json({
        success: false,
        message:
          "Cannot submit claim: the item has no description. Please contact the owner.",
      });
    }

    // Use updateOne with $push to avoid full-document validation
    const newClaim = {
      userId,
      description: description || "I am the owner of this item.",
      attachments,
      submittedAt: new Date(),
      claimStatus: "pending",
    };

    await Item.updateOne(
      { _id: itemId },
      {
        $push: { claimantClaims: newClaim },
        $set: { hasNewOwnerAction: true },
      }
    );

    // Fetch the updated item with populations
    const updatedItem = await Item.findById(itemId)
      .populate("reportedBy", "name email contact cnic")
      .populate("claimantClaims.userId", "name email contact cnic");

    // Add helper field for frontend
    updatedItem._doc.proofForClaimant = {
      finderDescription: updatedItem.finderDescription,
      finderAttachments: updatedItem.finderAttachments,
    };

    res.status(200).json({
      success: true,
      message: "Claim submitted. Owner will review.",
      data: updatedItem,
    });
  } catch (error) {
    console.error("submitClaim error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// approveClaimantClaim
// ----------------------------------------------
const approveClaimantClaim = async (req, res) => {
  try {
    const { itemId, userId, claimantUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId)
      return res
        .status(403)
        .json({ success: false, message: "Only owner can approve claims." });
    const claim = item.claimantClaims.find(
      (c) => c.userId.toString() === claimantUserId,
    );
    if (!claim)
      return res
        .status(404)
        .json({ success: false, message: "Claim not found." });
    if (claim.claimStatus !== "pending")
      return res
        .status(400)
        .json({ success: false, message: "Claim not pending." });
    claim.claimStatus = "approved";
    claim.respondedAt = new Date();
    item.isReturned = true;
    item.hasNewClaimerAction = true;
    await item.save();
    res.status(200).json({
      success: true,
      message: "Claim approved. Item handover ready.",
    });
  } catch (error) {
    console.error("approveClaimantClaim error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// rejectClaimantClaim
// ----------------------------------------------
const rejectClaimantClaim = async (req, res) => {
  try {
    const { itemId, userId, claimantUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId)
      return res
        .status(403)
        .json({ success: false, message: "Only owner can reject claims." });
    const claim = item.claimantClaims.find(
      (c) => c.userId.toString() === claimantUserId,
    );
    if (!claim)
      return res
        .status(404)
        .json({ success: false, message: "Claim not found." });
    if (claim.claimStatus !== "pending")
      return res
        .status(400)
        .json({ success: false, message: "Claim not pending." });
    claim.claimStatus = "rejected";
    claim.respondedAt = new Date();
    item.hasNewClaimerAction = true;
    await item.save();
    res.status(200).json({ success: true, message: "Claim rejected." });
  } catch (error) {
    console.error("rejectClaimantClaim error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// reverseClaimantRejection
// ----------------------------------------------
const reverseClaimantRejection = async (req, res) => {
  try {
    const { itemId, userId, claimantUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    if (item.reportedBy.toString() !== userId)
      return res
        .status(403)
        .json({ success: false, message: "Only owner can reverse rejection." });
    const claim = item.claimantClaims.find(
      (c) => c.userId.toString() === claimantUserId,
    );
    if (!claim)
      return res
        .status(404)
        .json({ success: false, message: "Claim not found." });
    if (claim.claimStatus !== "rejected")
      return res
        .status(400)
        .json({ success: false, message: "No rejected claim." });
    claim.claimStatus = "pending";
    claim.respondedAt = new Date();
    item.hasNewClaimerAction = true;
    await item.save();
    res.status(200).json({
      success: true,
      message: "Rejection reversed. Claim pending again.",
    });
  } catch (error) {
    console.error("reverseClaimantRejection error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// uploadDeliveryReceipt
// ----------------------------------------------
const uploadDeliveryReceipt = async (req, res) => {
  try {
    const { itemId, userId, description } = req.body;
    const attachments = saveUploadedFiles(req.files);
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });

    let isAuthorized = false;
    const uid = userId;
    if (item.status === "found") {
      const reporterId = item.reportedBy.toString();
      if (reporterId === uid && item.isReturned) isAuthorized = true;
    } else if (item.status === "lost") {
      const approvedFinder = item.finderClaims.find(
        (c) =>
          c.claimStatus === "approved" &&
          c.handoverRequestStatus === "approved",
      );
      if (
        approvedFinder &&
        approvedFinder.userId.toString() === uid &&
        item.isReturned
      )
        isAuthorized = true;
    }

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to upload delivery receipt.",
      });
    }

    item.deliveryReceipt = {
      description: description || "",
      attachments,
      uploadedBy: userId,
      uploadedAt: new Date(),
    };
    await item.save();
    res.status(200).json({ success: true, message: "Delivery receipt saved." });
  } catch (error) {
    console.error("uploadDeliveryReceipt error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// editDeliveryReceipt
// ----------------------------------------------
const editDeliveryReceipt = async (req, res) => {
  try {
    const { itemId, userId, description, attachmentsToKeep } = req.body;
    let newAttachments = [];
    if (req.files && req.files.length) {
      newAttachments = saveUploadedFiles(req.files);
    }
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });

    let isAuthorized = false;
    const uid = userId;
    if (item.status === "found") {
      const reporterId = item.reportedBy.toString();
      if (reporterId === uid && item.isReturned) isAuthorized = true;
    } else if (item.status === "lost") {
      const approvedFinder = item.finderClaims.find(
        (c) =>
          c.claimStatus === "approved" &&
          c.handoverRequestStatus === "approved",
      );
      if (
        approvedFinder &&
        approvedFinder.userId.toString() === uid &&
        item.isReturned
      )
        isAuthorized = true;
    }

    if (!isAuthorized) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized to edit receipt." });
    }
    // ---------- Total files validation ----------
    const MAX_TOTAL_FILES = 10;
    let keptAttachments = [];
    if (attachmentsToKeep) {
      const keepIds = JSON.parse(attachmentsToKeep);
      keptAttachments = item.deliveryReceipt.attachments.filter((att) =>
        keepIds.includes(att._id.toString()),
      );
    } else {
      keptAttachments = item.deliveryReceipt.attachments;
    }
    const newFilesCount = req.files ? req.files.length : 0;
    if (keptAttachments.length + newFilesCount > MAX_TOTAL_FILES) {
      return res.status(400).json({
        success: false,
        message: `Total files cannot exceed ${MAX_TOTAL_FILES}. You already have ${keptAttachments.length} files.`,
      });
    }
    if (attachmentsToKeep) {
      const keepIds = JSON.parse(attachmentsToKeep);
      item.deliveryReceipt.attachments =
        item.deliveryReceipt.attachments.filter((att) =>
          keepIds.includes(att._id.toString()),
        );
    }
    if (description !== undefined)
      item.deliveryReceipt.description = description;
    if (newAttachments.length) {
      item.deliveryReceipt.attachments.push(...newAttachments);
    }
    item.deliveryReceipt.uploadedAt = new Date();
    await item.save();
    res.status(200).json({ success: true, message: "Receipt updated." });
  } catch (error) {
    console.error("editDeliveryReceipt error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// sendPrivateMessage
// ----------------------------------------------
const sendPrivateMessage = async (req, res) => {
  try {
    const { itemId, senderId, receiverId, senderName, text } = req.body;
    const attachments = saveUploadedFiles(req.files);

    if (!itemId || !senderId || !receiverId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    // Retry logic for version conflicts (max 3 attempts)
    let retries = 3;
    while (retries > 0) {
      try {
        const item = await Item.findById(itemId);
        if (!item)
          return res
            .status(404)
            .json({ success: false, message: "Item not found" });

        const encryptedMsg = encrypt(text || "");

        const senderObjId = new mongoose.Types.ObjectId(senderId);
        const receiverObjId = new mongoose.Types.ObjectId(receiverId);
        const sortedParticipants = [senderObjId, receiverObjId].sort();

        // Find thread
        let threadIndex = -1;
        for (let i = 0; i < item.privateMessages.length; i++) {
          const pm = item.privateMessages[i];
          const participants = pm.participants.map((p) => p.toString());
          if (
            participants.includes(senderId) &&
            participants.includes(receiverId)
          ) {
            threadIndex = i;
            break;
          }
        }

        // Calculate next order number
        let maxOrder = 0;
        let thread = null;
        if (threadIndex !== -1) {
          thread = item.privateMessages[threadIndex];
          thread.messages.forEach((m) => {
            if (m.order > maxOrder) maxOrder = m.order;
          });
        } else {
          // Create new thread if not exists
          const newThread = {
            participants: sortedParticipants,
            messages: [],
            lastUpdated: new Date(),
          };
          item.privateMessages.push(newThread);
          threadIndex = item.privateMessages.length - 1;
          thread = item.privateMessages[threadIndex];
          maxOrder = 0;
        }

        const now = new Date();
        const newMessage = {
          sender: senderObjId,
          senderName: senderName || "User",
          text: text || "",
          encryptedText: encryptedMsg,
          attachments,
          timestamp: now,
          status: "sent",
          edited: false,
          deleted: false,
          deletedForUsers: [],
          order: maxOrder + 1, 
        };

        thread.messages.push(newMessage);
        thread.lastUpdated = new Date();
        item.markModified("privateMessages");
        await item.save();

        const savedMessage = thread.messages[thread.messages.length - 1];
        const unreadKey = `privateUnread.unread_${receiverId}_${senderId}`;
        await Item.updateOne({ _id: itemId }, { $inc: { [unreadKey]: 1 } });

        if (!savedMessage._id) savedMessage._id = new mongoose.Types.ObjectId();
        return res.status(200).json({
          success: true,
          message: "Message sent.",
          messageId: savedMessage._id,
          newMessage: savedMessage,
        });
      } catch (err) {
        if (err.name === "VersionError" && retries > 1) {
          retries--;
          continue;
        }
        throw err;
      }
    }
    throw new Error("Failed after retries");
  } catch (error) {
    console.error("sendPrivateMessage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// getPrivateMessages (updated with deletion filtering)
// ----------------------------------------------
const getPrivateMessages = async (req, res) => {
  try {
    const { itemId, userId, otherUserId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });

    const privateThread = item.privateMessages.find(
      (pm) =>
        pm.participants.map((p) => p.toString()).includes(userId) &&
        pm.participants.map((p) => p.toString()).includes(otherUserId),
    );
    if (!privateThread)
      return res.status(200).json({ success: true, messages: [] });

    let updated = false;
    for (const msg of privateThread.messages) {
      if (msg.sender.toString() === otherUserId && msg.status !== "read") {
        msg.status = "read";
        msg.readAt = new Date();
        updated = true;
      } else if (msg.sender.toString() === userId && msg.status === "sent") {
        msg.status = "delivered";
        updated = true;
      }
    }
    if (updated) await item.save();

    if (item.privateUnread) {
      const unreadKey = `unread_${userId}_${otherUserId}`;
      delete item.privateUnread[unreadKey];
      await item.save();
    }

    const visibleMessages = privateThread.messages.filter(
      (msg) => !msg.deleted && !msg.deletedForUsers.includes(userId),
    );

    const decryptedMessages = visibleMessages.map((msg) => {
      let displayText = msg.text;
      if (msg.encryptedText) {
        const decrypted = decrypt(msg.encryptedText);
        if (decrypted) displayText = decrypted;
      }
      return { ...msg.toObject(), text: displayText, encryptedText: undefined };
    });

    decryptedMessages.sort((a, b) => a.order - b.order);

    res.status(200).json({ success: true, messages: decryptedMessages });
  } catch (error) {
    console.error("getPrivateMessages error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// editPrivateMessage
// ----------------------------------------------
const editPrivateMessage = async (req, res) => {
  try {
    const { itemId, userId, otherUserId, messageId, newText } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });

    const privateThread = item.privateMessages.find(
      (pm) =>
        pm.participants.map((p) => p.toString()).includes(userId) &&
        pm.participants.map((p) => p.toString()).includes(otherUserId),
    );
    if (!privateThread)
      return res
        .status(404)
        .json({ success: false, message: "Thread not found" });

    const msg = privateThread.messages.id(messageId);
    if (!msg)
      return res
        .status(404)
        .json({ success: false, message: "Message not found" });
    if (msg.sender.toString() !== userId) {
      return res
        .status(403)
        .json({ success: false, message: "Can only edit your own messages." });
    }

    // Save current version to editHistory
    const oldVersion = {
      text: msg.text,
      encryptedText: msg.encryptedText,
      editedAt: msg.editedAt || new Date(),
    };
    msg.editHistory = msg.editHistory || [];
    msg.editHistory.push(oldVersion);

    // Update message
    msg.text = newText;
    msg.encryptedText = encrypt(newText);
    msg.edited = true;
    msg.editedAt = new Date();

    await item.save();
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("editPrivateMessage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// deletePrivateMessage (bulk delete forMe / forEveryone)
// ----------------------------------------------
const deletePrivateMessage = async (req, res) => {
  try {
    const { itemId, userId, otherUserId, messageIds, mode } = req.body;
    if (!messageIds || !messageIds.length) {
      return res
        .status(400)
        .json({ success: false, message: "No message IDs provided" });
    }

    const FIFTEEN_MIN = 15 * 60 * 1000;
    const now = new Date();

    // For "forEveryone" mode, first verify all conditions without saving
    if (mode === "forEveryone") {
      const item = await Item.findById(itemId).lean();
      if (!item)
        return res
          .status(404)
          .json({ success: false, message: "Item not found" });

      const thread = item.privateMessages?.find(
        (pm) =>
          pm.participants.map((p) => p.toString()).includes(userId) &&
          pm.participants.map((p) => p.toString()).includes(otherUserId),
      );
      if (!thread)
        return res
          .status(404)
          .json({ success: false, message: "Thread not found" });

      for (const msgId of messageIds) {
        const msg = thread.messages.find((m) => m._id.toString() === msgId);
        if (!msg) continue;
        if (msg.sender.toString() !== userId) {
          return res.status(403).json({
            success: false,
            message: `Message ${msgId} not owned by you`,
          });
        }
        const age = now - new Date(msg.timestamp);
        if (age > FIFTEEN_MIN) {
          return res.status(400).json({
            success: false,
            message: `Message ${msgId} is older than 15 minutes`,
          });
        }
        if (msg.status === "read") {
          return res.status(400).json({
            success: false,
            message: `Message ${msgId} has already been read`,
          });
        }
      }
    }

    // Perform deletion with retry on version error
    let retries = 3;
    while (retries > 0) {
      try {
        const item = await Item.findById(itemId);
        if (!item)
          return res
            .status(404)
            .json({ success: false, message: "Item not found" });

        const thread = item.privateMessages.find(
          (pm) =>
            pm.participants.map((p) => p.toString()).includes(userId) &&
            pm.participants.map((p) => p.toString()).includes(otherUserId),
        );
        if (!thread)
          return res
            .status(404)
            .json({ success: false, message: "Thread not found" });

        let modified = false;

        for (const msgId of messageIds) {
          const msg = thread.messages.id(msgId);
          if (!msg) continue;

          if (mode === "forMe") {
            if (!msg.deletedForUsers.includes(userId)) {
              msg.deletedForUsers.push(userId);
              modified = true;
            }
          } else if (mode === "forEveryone") {
            if (!msg.deleted) {
              msg.deleted = true;
              msg.text = "This message was deleted";
              msg.encryptedText = "";
              if (!msg.deletedForUsers.includes(userId))
                msg.deletedForUsers.push(userId);
              if (!msg.deletedForUsers.includes(otherUserId))
                msg.deletedForUsers.push(otherUserId);
              modified = true;
            }
          }
        }

        if (modified) {
          await item.save();
          return res
            .status(200)
            .json({ success: true, message: "Messages deleted successfully" });
        } else {
          return res
            .status(200)
            .json({ success: true, message: "No changes needed" });
        }
      } catch (err) {
        if (err.name === "VersionError" && retries > 1) {
          retries--;
          continue;
        }
        throw err;
      }
    }
    throw new Error("Failed after multiple retries due to version conflicts");
  } catch (error) {
    console.error("deletePrivateMessage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const clearAllChatForMe = async (req, res) => {
  try {
    const { itemId, userId, otherUserId } = req.body;

    let retries = 3;
    while (retries > 0) {
      try {
        const item = await Item.findById(itemId);
        if (!item)
          return res
            .status(404)
            .json({ success: false, message: "Item not found" });

        const thread = item.privateMessages.find(
          (pm) =>
            pm.participants.map((p) => p.toString()).includes(userId) &&
            pm.participants.map((p) => p.toString()).includes(otherUserId),
        );
        if (!thread)
          return res
            .status(404)
            .json({ success: false, message: "Thread not found" });

        let modified = false;
        for (const msg of thread.messages) {
          if (!msg.deletedForUsers.includes(userId)) {
            msg.deletedForUsers.push(userId);
            modified = true;
          }
        }

        if (modified) {
          await item.save();
          return res
            .status(200)
            .json({ success: true, message: "All messages cleared for you" });
        } else {
          return res
            .status(200)
            .json({ success: true, message: "Chat already cleared" });
        }
      } catch (err) {
        if (err.name === "VersionError" && retries > 1) {
          retries--;
          continue;
        }
        throw err;
      }
    }
    throw new Error("Failed after multiple retries due to version conflicts");
  } catch (error) {
    console.error("clearAllChatForMe error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// Legacy message functions (kept for compatibility)
// ----------------------------------------------
const sendMessage = async (req, res) => {
  try {
    const { itemId, senderId, senderName, text } = req.body;
    const attachments = saveUploadedFiles(req.files);
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    const newMessage = {
      sender: senderId,
      senderName,
      text: text || "",
      attachments,
      timestamp: new Date(),
    };
    item.messages.push(newMessage);
    if (item.reportedBy.toString() === senderId) item.hasNewOwnerAction = true;
    else item.hasNewClaimerAction = true;
    item.permanentSeenUsers = item.permanentSeenUsers.filter(
      (u) => u.toString() !== senderId,
    );
    await item.save();
    const refreshed = await Item.findById(itemId)
      .populate("reportedBy", "name email contact cnic")
      .populate("claimedBy", "name email contact cnic");
    res.status(200).json({ success: true, data: refreshed });
  } catch (error) {
    console.error("sendMessage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const editMessage = async (req, res) => {
  try {
    const { itemId, messageId, newText } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    const msg = item.messages.id(messageId);
    if (msg) {
      msg.text = newText;
      msg.edited = true;
      msg.editedAt = new Date();
      await item.save();
    }
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("editMessage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteMessage = async (req, res) => {
  try {
    const { itemId, messageId } = req.body;
    const item = await Item.findById(itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Item not found" });
    item.messages = item.messages.filter(
      (msg) => msg._id.toString() !== messageId,
    );
    await item.save();
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("deleteMessage error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// markAsSeenPermanent
// ----------------------------------------------
const markAsSeenPermanent = async (req, res) => {
  try {
    const { itemId, userId } = req.body;
    await Item.findByIdAndUpdate(itemId, {
      $addToSet: { permanentSeenUsers: userId },
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("markAsSeenPermanent error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------------------------------------
// markTabAsSeenPermanent
// ----------------------------------------------
const markTabAsSeenPermanent = async (req, res) => {
  try {
    const { itemId, userId, tabType } = req.body;
    const updateField =
      tabType === "requestOnMyItems"
        ? "tabPermanentSeenUsers.requestOnMyItems"
        : "tabPermanentSeenUsers.trackMyClaims";
    await Item.findByIdAndUpdate(itemId, {
      $addToSet: { [updateField]: userId },
    });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("markTabAsSeenPermanent error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get total pending claims on items reported by the user
const getPendingClaimsOnMyItems = async (req, res) => {
  try {
    const userId = req.userId;
    const result = await Item.aggregate([
      {
        $match: {
          reportedBy: new mongoose.Types.ObjectId(userId),
          isReturned: false
        }
      },
      {
        $project: {
          pendingFinder: { $size: { $filter: { input: "$finderClaims", as: "c", cond: { $eq: ["$$c.claimStatus", "pending"] } } } },
          pendingClaimant: { $size: { $filter: { input: "$claimantClaims", as: "c", cond: { $eq: ["$$c.claimStatus", "pending"] } } } }
        }
      },
      { $group: { _id: null, total: { $sum: { $add: ["$pendingFinder", "$pendingClaimant"] } } } }
    ]);
    const total = result.length > 0 ? result[0].total : 0;
    res.json({ success: true, count: total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get total updates on claims submitted by the user (approved/rejected)
const getMyClaimsUpdatesCount = async (req, res) => {
  try {
    const userId = req.userId;
    const lastSeen = parseInt(req.query.lastSeen) || 0;
    const lastSeenDate = new Date(lastSeen);

    const result = await Item.aggregate([
      {
        $match: {
          $or: [
            { "finderClaims.userId": new mongoose.Types.ObjectId(userId) },
            { "claimantClaims.userId": new mongoose.Types.ObjectId(userId) }
          ]
        }
      },
      {
        $project: {
          myFinderClaims: {
            $filter: {
              input: "$finderClaims",
              as: "c",
              cond: {
                $and: [
                  { $eq: ["$$c.userId", new mongoose.Types.ObjectId(userId)] },
                  { $ne: ["$$c.claimStatus", "pending"] },
                  { $gt: ["$$c.respondedAt", lastSeenDate] }
                ]
              }
            }
          },
          myClaimantClaims: {
            $filter: {
              input: "$claimantClaims",
              as: "c",
              cond: {
                $and: [
                  { $eq: ["$$c.userId", new mongoose.Types.ObjectId(userId)] },
                  { $ne: ["$$c.claimStatus", "pending"] },
                  { $gt: ["$$c.respondedAt", lastSeenDate] }
                ]
              }
            }
          }
        }
      },
      {
        $project: {
          total: { $add: [{ $size: "$myFinderClaims" }, { $size: "$myClaimantClaims" }] }
        }
      },
      { $group: { _id: null, total: { $sum: "$total" } } }
    ]);

    const total = result.length > 0 ? result[0].total : 0;
    res.json({ success: true, count: total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get total pending handover requests for the user (as finder)
const getPendingHandoverRequestsCount = async (req, res) => {
  try {
    const userId = req.userId;
    const result = await Item.aggregate([
      {
        $match: {
          $or: [
            { "finderClaims.userId": new mongoose.Types.ObjectId(userId), "finderClaims.handoverRequestStatus": "pending", isReturned: false },
            { reportedBy: new mongoose.Types.ObjectId(userId), "finderClaims.handoverRequestStatus": { $in: ["approved", "rejected"] } }
          ]
        }
      },
      { $count: "total" }
    ]);
    const total = result.length > 0 ? result[0].total : 0;
    res.json({ success: true, count: total });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// Get badge counts for handover: receivedPending + sentResolved
const getHandoverBadgeCount = async (req, res) => {
  try {
    const userId = req.userId;
    const lastSeen = parseInt(req.query.lastSeen) || 0;
    const lastSeenDate = new Date(lastSeen);

    const receivedPending = await Item.countDocuments({
      finderClaims: {
        $elemMatch: {
          userId: new mongoose.Types.ObjectId(userId),
          handoverRequestStatus: "pending",
          "handoverRequest.requestedAt": { $gt: lastSeenDate }
        }
      }
    });

    const sentResolved = await Item.countDocuments({
      reportedBy: new mongoose.Types.ObjectId(userId),
      "finderClaims.handoverRequestStatus": { $in: ["approved", "rejected"] },
      "finderClaims.handoverRequest.respondedAt": { $gt: lastSeenDate }
    });

    res.json({ success: true, receivedPending, sentResolved });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================
// AI MATCHING: 
// =============================================
const findMatches = async (req, res) => {
  try {
    const itemId = req.params.id;
    const sourceItem = await Item.findById(itemId);
    if (!sourceItem) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    if (!sourceItem.imageVector && !sourceItem.clipVector) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'No image vector available for matching.'
      });
    }

    const targetStatus = sourceItem.status === 'lost' ? 'found' : 'lost';

    // ===  Category Group Filtering ===
    const categoryGroup = sourceItem.categoryGroup || 'other';

    const targetItems = await Item.find({
      status: targetStatus,
      _id: { $ne: sourceItem._id },
      isReturned: false,
      categoryGroup: categoryGroup, // ← CRUCIAL FILTER
      $or: [
        { imageVector: { $exists: true, $ne: null } },
        { clipVector: { $exists: true, $ne: null } }
      ]
    })
      .populate('reportedBy', 'name email username')
      .limit(300); // Increased limit for better recall

    if (targetItems.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: 'No items in same category to compare.'
      });
    }

    const matches = await findMatchingItems(sourceItem, targetItems);

    res.status(200).json({
      success: true,
      count: matches.length,
      data: matches
    });

  } catch (error) {
    console.error('AI Matching error:', error);
    res.status(500).json({ success: false, message: 'AI Matching failed' });
  }
};
// ----------------------------------------------
// Exports
// ----------------------------------------------
module.exports = {
  createItem,
  getAllItems,
  getSingleItem,
  updateItemReport,
  notifyOwner,
  requestHandoverToFinder,
  respondToHandover,
  reverseHandoverRejection,
  cancelHandoverRequest,
  submitClaim,
  approveClaimantClaim,
  rejectClaimantClaim,
  reverseClaimantRejection,
  uploadDeliveryReceipt,
  editDeliveryReceipt,
  sendPrivateMessage,
  getPrivateMessages,
  editPrivateMessage,
  deletePrivateMessage,
  clearAllChatForMe,
  sendMessage,
  editMessage,
  deleteMessage,
  markAsSeenPermanent,
  markTabAsSeenPermanent,
  getPendingClaimsOnMyItems,
  getMyClaimsUpdatesCount,
  getPendingHandoverRequestsCount,
  getHandoverBadgeCount,
  approveFinderClaim,
  rejectFinderClaim,
  reverseFinderRejection,
  findMatches,
};
