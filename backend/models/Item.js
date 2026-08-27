const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  mimeType: String,
  path: String,
  size: Number,
  uploadedAt: { type: Date, default: Date.now },
});

const messageSchema = new mongoose.Schema({
  _id: {
    type: mongoose.Schema.Types.ObjectId,
    default: () => new mongoose.Types.ObjectId(),
  },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  senderName: String,
  text: { type: String, default: "" },
  encryptedText: { type: String, default: "" },
  attachments: [attachmentSchema],
  edited: { type: Boolean, default: false },
  editedAt: Date,
  editHistory: [
    {
      text: { type: String, default: "" },
      encryptedText: { type: String, default: "" },
      editedAt: { type: Date, default: Date.now },
    },
  ],
  deleted: { type: Boolean, default: false },
  deletedForUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  timestamp: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ["sent", "delivered", "read"],
    default: "sent",
  },
  readAt: { type: Date },
  order: { type: Number, default: 0 },
});

const privateMessageSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  messages: [messageSchema],
  lastUpdated: { type: Date, default: Date.now },
});

const finderClaimSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  description: { type: String, default: "" },
  attachments: [attachmentSchema],
  submittedAt: { type: Date, default: Date.now },
  claimStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  respondedAt: Date,
  handoverRequestStatus: {
    type: String,
    enum: ["none", "pending", "approved", "rejected"],
    default: "none",
  },
  handoverRequest: {
    proofDescription: { type: String, default: "" },
    proofAttachments: [attachmentSchema],
    requestedAt: Date,
    respondedAt: Date,
  },
});

const claimantClaimSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  description: { type: String, default: "" },
  attachments: [attachmentSchema],
  submittedAt: { type: Date, default: Date.now },
  claimStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  respondedAt: Date,
});

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    status: { type: String, enum: ["lost", "found"], required: true },
    location: { type: String, required: true },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    editIdempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    verificationQuestion: { type: String, default: "" },
    verificationAttachments: [attachmentSchema],
    finderDescription: { type: String, default: "" },
    finderAttachments: [attachmentSchema],

    // AI fields 
    imageVector: {
      type: [Number],
      default: null
    },
    detectedCategory: {
      type: String,
      default: 'unknown',
      index: true
    },
    categoryGroup: {              
      type: String,
      default: 'other',
      index: true
    },
    categoryConfidence: {
      type: Number,
      default: 0
    },
    clipVector: {
      type: [Number],
      default: null
    },
    colorVector: {
      type: [Number],
      default: null
    },

    finderClaims: [finderClaimSchema],
    claimantClaims: [claimantClaimSchema],
    privateMessages: [privateMessageSchema],

    isVerified: { type: Boolean, default: false },
    isFlagged: { type: Boolean, default: false },

    claimStatus: {
      type: String,
      enum: ["available", "pending", "approved", "rejected"],
      default: "available",
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    claimDescription: { type: String, default: "" },
    verificationAnswer: { type: String, default: "" },
    proofDescription: { type: String, default: "" },
    proofAttachments: [attachmentSchema],
    handoverRequest: {
      status: {
        type: String,
        enum: ["none", "pending", "approved", "rejected"],
        default: "none",
      },
      requesterId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      proofDescription: { type: String, default: "" },
      proofAttachments: [attachmentSchema],
      requestedAt: Date,
      respondedAt: Date,
    },
    deliveryReceipt: {
      description: { type: String, default: "" },
      attachments: [attachmentSchema],
      uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      uploadedAt: Date,
    },
    messages: [messageSchema],
    editHistory: [{ updatedAt: Date, details: Object }],
    permanentSeenUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    tabPermanentSeenUsers: {
      requestOnMyItems: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      trackMyClaims: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },
    hasNewOwnerAction: { type: Boolean, default: false },
    hasNewClaimerAction: { type: Boolean, default: false },
    isReturned: { type: Boolean, default: false },
    ownerReceived: { type: Boolean, default: false },
    userReturned: { type: Boolean, default: false },
    privateUnread: { type: Object, default: {} },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Item", itemSchema);