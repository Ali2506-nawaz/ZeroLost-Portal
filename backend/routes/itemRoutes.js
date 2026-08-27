const express = require("express");
const router = express.Router();
const multer = require("multer");
const { upload, MAX_FILE_SIZE_BYTES } = require("../middleware/upload");
const authMiddleware = require("../middleware/authMiddleware");
const fs = require("fs");
const path = require("path");
const Item = require("../models/Item");
const {
  createItem,
  getAllItems,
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
  approveFinderClaim,
  rejectFinderClaim,
  reverseFinderRejection,
  getSingleItem,
  getPendingClaimsOnMyItems,
  getMyClaimsUpdatesCount,
  getPendingHandoverRequestsCount,
  getHandoverBadgeCount,
  findMatches,
} = require("../controllers/itemController");

// ---------- Multer error handler ----------
const MAX_UPLOAD_FILES = 10;
const MAX_FILE_SIZE_MB = MAX_FILE_SIZE_BYTES / (1024 * 1024); // 5MB
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // ✅ File count limit
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        success: false,
        message: `You can not upload more than ${MAX_UPLOAD_FILES} files.`,
      });
    }
    // ✅ File size limit
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: `File size must be under ${MAX_FILE_SIZE_MB}MB.`,
      });
    }
    // Baki multer errors (rare)
    return res.status(400).json({ success: false, message: err.message });
  } else if (err) {
    // Custom error from fileFilter (unsupported type etc.)
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
};
// ==================== GET ROUTES ====================
// Get all items
router.get("/", authMiddleware, getAllItems);

// Protected file download (literal route)
router.get("/file/:filename", authMiddleware, async (req, res) => {
  try {
    const filename = req.params.filename;
    const userId = req.userId;
    console.log("\n========== FILE DOWNLOAD REQUEST ==========");
    console.log("Requested file:", filename);
    console.log("User ID:", userId);

    const item = await Item.findOne({
      $or: [
        { "verificationAttachments.filename": filename },
        { "finderAttachments.filename": filename },
        { "proofAttachments.filename": filename },
        { "deliveryReceipt.attachments.filename": filename },
        { "privateMessages.messages.attachments.filename": filename },
        { "finderClaims.attachments.filename": filename },
        { "claimantClaims.attachments.filename": filename },
        { "finderClaims.handoverRequest.proofAttachments.filename": filename },
        { "handoverRequest.proofAttachments.filename": filename },
      ],
    });

    if (!item) {
      console.log("❌ File not found in any item");
      return res
        .status(404)
        .json({ success: false, message: "File not found" });
    }
    console.log("✅ Found item ID:", item._id.toString());
    console.log("Item owner (reportedBy):", item.reportedBy.toString());

    // --- Find out where the file is stored ---
    let fileLocation = null;

    const checkLocation = (obj, path) => {
      if (obj && obj.filename === filename) return path;
      return null;
    };

    // Top-level attachments
    if (item.verificationAttachments?.some((a) => a.filename === filename))
      fileLocation = "verificationAttachments";
    if (item.finderAttachments?.some((a) => a.filename === filename))
      fileLocation = "finderAttachments";
    if (item.proofAttachments?.some((a) => a.filename === filename))
      fileLocation = "proofAttachments";
    if (item.deliveryReceipt?.attachments?.some((a) => a.filename === filename))
      fileLocation = "deliveryReceipt.attachments";

    // Finder claims
    if (!fileLocation && item.finderClaims) {
      for (let i = 0; i < item.finderClaims.length; i++) {
        const claim = item.finderClaims[i];
        if (claim.attachments?.some((a) => a.filename === filename)) {
          fileLocation = `finderClaims[${i}].attachments`;
          break;
        }
        if (
          claim.handoverRequest?.proofAttachments?.some(
            (a) => a.filename === filename,
          )
        ) {
          fileLocation = `finderClaims[${i}].handoverRequest.proofAttachments`;
          break;
        }
      }
    }
    // Claimant claims
    if (!fileLocation && item.claimantClaims) {
      for (let i = 0; i < item.claimantClaims.length; i++) {
        if (
          item.claimantClaims[i].attachments?.some(
            (a) => a.filename === filename,
          )
        ) {
          fileLocation = `claimantClaims[${i}].attachments`;
          break;
        }
      }
    }
    // Private messages
    if (!fileLocation && item.privateMessages) {
      for (let i = 0; i < item.privateMessages.length; i++) {
        const thread = item.privateMessages[i];
        for (let j = 0; j < thread.messages.length; j++) {
          if (
            thread.messages[j].attachments?.some((a) => a.filename === filename)
          ) {
            fileLocation = `privateMessages[${i}].messages[${j}].attachments`;
            break;
          }
        }
        if (fileLocation) break;
      }
    }
    // Legacy handoverRequest
    if (
      !fileLocation &&
      item.handoverRequest?.proofAttachments?.some(
        (a) => a.filename === filename,
      )
    ) {
      fileLocation = "handoverRequest.proofAttachments";
    }

    console.log("📍 File location in item:", fileLocation);

    if (!fileLocation) {
      console.log(
        "❌ File referenced in $or but not found in known fields (inconsistency)",
      );
      return res
        .status(404)
        .json({ success: false, message: "File location mismatch" });
    }

    // --- Authorization based on location ---
    let authorized = false;

    // Owner always allowed
    if (item.reportedBy.toString() === userId) {
      console.log("✅ User is the owner → authorized");
      authorized = true;
    }

    // Finder claims
    if (!authorized && fileLocation?.startsWith("finderClaims")) {
      const match = fileLocation.match(/finderClaims\[(\d+)\]/);
      if (match) {
        const idx = parseInt(match[1]);
        const claimUserId = item.finderClaims[idx].userId.toString();
        console.log(
          `File in finder claim #${idx}, claim.userId = ${claimUserId}`,
        );
        if (claimUserId === userId) {
          console.log("✅ User is the finder → authorized");
          authorized = true;
        }
      }
    }

    // Claimant claims
    if (!authorized && fileLocation?.startsWith("claimantClaims")) {
      const match = fileLocation.match(/claimantClaims\[(\d+)\]/);
      if (match) {
        const idx = parseInt(match[1]);
        const claimUserId = item.claimantClaims[idx].userId.toString();
        console.log(
          `File in claimant claim #${idx}, claim.userId = ${claimUserId}`,
        );
        if (claimUserId === userId) {
          console.log("✅ User is the claimant → authorized");
          authorized = true;
        }
      }
    }

    // Delivery receipt attachments – allow any authenticated user
    if (!authorized && fileLocation === "deliveryReceipt.attachments") {
      console.log("✅ Delivery receipt – allowing any authenticated user");
      authorized = true;
    }

    // Private chat participant
    if (!authorized && fileLocation?.startsWith("privateMessages")) {
      const match = fileLocation.match(/privateMessages\[(\d+)\]/);
      if (match) {
        const idx = parseInt(match[1]);
        const participants = item.privateMessages[idx].participants.map((p) =>
          p.toString(),
        );
        console.log(
          `File in private thread #${idx}, participants =`,
          participants,
        );
        if (participants.includes(userId)) {
          console.log("✅ User is a participant in the chat → authorized");
          authorized = true;
        }
      }
    }

    // Handle top-level fields with proper authorization
    if (!authorized && fileLocation === "verificationAttachments") {
      // Allow any authenticated user to download ownership proof
      authorized = true;
    } else if (!authorized && fileLocation === "finderAttachments") {
      // Allow any authenticated user to download finder proof
      authorized = true;
    } else if (!authorized && fileLocation === "proofAttachments") {
      // proofAttachments may be used for other purposes; only owner allowed
      console.log(
        `File in proofAttachments – only owner can access (owner ID: ${item.reportedBy.toString()})`,
      );
    } else if (!authorized && fileLocation === "finderAttachments") {
      // For found items, allow:
      // 1. The finder (reporter)
      // 2. Any user who has submitted a claimant claim (pending/approved/rejected) on this found item
      let hasClaimantClaim = false;
      if (item.status === "found" && item.claimantClaims) {
        hasClaimantClaim = item.claimantClaims.some(
          (claim) => claim.userId.toString() === userId,
        );
      }
      if (
        item.status === "found" &&
        (item.reportedBy.toString() === userId || hasClaimantClaim)
      ) {
        console.log(
          "✅ User is either the finder or has submitted a claim → authorized",
        );
        authorized = true;
      } else {
        console.log(
          `File in finderAttachments – only the finder or claimant can access (finder ID: ${item.reportedBy.toString()})`,
        );
      }
    } else if (!authorized && fileLocation === "proofAttachments") {
      // proofAttachments may be used for other purposes; only owner allowed
      console.log(
        `File in proofAttachments – only owner can access (owner ID: ${item.reportedBy.toString()})`,
      );
    }

    if (!authorized) {
      console.log("❌ AUTHORIZATION FAILED");
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const filePath = path.join(__dirname, "../uploads", filename);
    if (!fs.existsSync(filePath)) {
      console.log("❌ File not found on disk:", filePath);
      return res
        .status(404)
        .json({ success: false, message: "File not found" });
    }

    console.log("✅ Sending file");
    res.sendFile(filePath);
  } catch (error) {
    console.error("File access error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/pending-claims-count", authMiddleware, getPendingClaimsOnMyItems);
router.get("/my-claims-updates-count", authMiddleware, getMyClaimsUpdatesCount);

router.get("/pending-handover-requests-count", authMiddleware, getPendingHandoverRequestsCount);

router.get("/handover-badge-count", authMiddleware, getHandoverBadgeCount);

// ===== AI MATCHING ROUTE =====
router.get("/match/:id", authMiddleware, findMatches);
router.get("/:id", getSingleItem);

// ==================== POST ROUTES ====================
// const MAX_UPLOAD_FILES = 10;
router.post(
  "/",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  createItem,
);
router.put(
  "/update-report",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  updateItemReport,
);
router.post(
  "/notify-owner",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  notifyOwner,
);
router.post(
  "/handover/request",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  requestHandoverToFinder,
);

router.post("/handover/respond", respondToHandover);
router.post("/handover/reverse-rejection", reverseHandoverRejection);
router.post("/handover/cancel", cancelHandoverRequest);
router.post(
  "/claim/submit",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  submitClaim,
);
router.post("/claim/approve", approveClaimantClaim);
router.post("/claim/reject", rejectClaimantClaim);
router.post("/claim/reverse-rejection", reverseClaimantRejection);
router.post(
  "/delivery-receipt/upload",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  uploadDeliveryReceipt,
);
router.post(
  "/delivery-receipt/edit",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  editDeliveryReceipt,
);
router.post(
  "/private-message/send",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  sendPrivateMessage,
);
router.post("/private-messages", getPrivateMessages);
router.post("/private-message/edit", editPrivateMessage);
router.post("/private-message/delete", deletePrivateMessage);
router.post("/private-message/clear-all", clearAllChatForMe); // new route
router.post(
  "/message/send",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  sendMessage,
);
router.post("/message/edit", editMessage);
router.post("/message/delete", deleteMessage);
router.post("/mark-seen-permanent", markAsSeenPermanent);
router.post("/mark-tab-seen-permanent", markTabAsSeenPermanent);
router.post("/finder-claim/approve", approveFinderClaim);
router.post("/finder-claim/reject", rejectFinderClaim);
router.post("/finder-claim/reverse-rejection", reverseFinderRejection);

module.exports = router;
