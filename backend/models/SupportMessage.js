const mongoose = require("mongoose");

const attachmentSchema = new mongoose.Schema({
  filename: String,
  originalName: String,
  mimeType: String,
  path: String,
  size: Number,
  uploadedAt: { type: Date, default: Date.now },
});

const supportMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    guestEmail: { type: String, default: null },
    subject: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    attachments: [attachmentSchema],
    status: {
      type: String,
      enum: ["pending", "replied", "resolved"],
      default: "pending",
    },
    adminReply: {
      message: String,
      attachments: [attachmentSchema],
      repliedAt: Date,
      repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("SupportMessage", supportMessageSchema);
