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
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  senderName: { type: String, default: "" },
  text: { type: String, required: true },
  attachments: [attachmentSchema],
  isAdmin: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now },
});

const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, unique: true },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "in-progress", "resolved", "closed"],
      default: "open",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    guestEmail: { type: String, default: null }, // for non-logged-in users
    messages: [messageSchema],
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    category: { type: String, default: "general" },
    isAppeal: { type: Boolean, default: false }, // for suspended account appeals
    hiddenFor: {
      type: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        hiddenAt: { type: Date, default: Date.now },
      }],
      default: [], 
    },
    userLastReadAt: { type: Date, default: null },
    adminLastReadAt: { type: Date, default: null },
  },
  { timestamps: true },
);

// Generate ticket ID before saving
supportTicketSchema.pre("save", function () {
  if (!this.ticketId) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, "0");
    this.ticketId = `ZLT-${year}${month}${day}-${random}`;
  }
});

module.exports = mongoose.model("SupportTicket", supportTicketSchema);
