const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");
const { upload } = require("../middleware/upload");
const multer = require("multer");
const {
  createTicket,
  createPublicTicket,
  addMessage,
  getUserTickets,
  getTicketById,
  getAllTickets,
  updateTicketStatus,
  getTicketStats,
  getGuestTicket,
  addGuestMessage,
  sendTicketOtp,
  verifyTicketOtpAndCreate,
  resendTicketOtp,
  deleteTicket,
  markAllAsRead,
} = require("../controllers/supportController");
const fs = require("fs");
const path = require("path");

// ✅ MAX 10 FILES
const MAX_UPLOAD_FILES = 10;

// ✅ MULTER ERROR HANDLER
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    // File count limit
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return res.status(400).json({
        success: false,
        message: `You can only upload up to ${MAX_UPLOAD_FILES} files.`,
      });
    }
    // File size limit
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: `File size must be under 5MB.`,
      });
    }
    // Other multer errors
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  } else if (err) {
    // Custom error from fileFilter (unsupported type etc.)
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
  next();
};

// ==================== PUBLIC ROUTES ====================
router.post(
  "/public",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  createPublicTicket,
);
// ==================== OTP ROUTES (NO AUTH) ====================
router.post(
  "/send-otp",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  sendTicketOtp,
);
router.post("/verify-otp-create", verifyTicketOtpAndCreate);
router.post("/resend-otp", resendTicketOtp);
// ==================== USER ROUTES (AUTH) ====================
router.post(
  "/",
  authMiddleware,
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  createTicket,
);
router.get("/my", authMiddleware, getUserTickets);
router.get("/:id", authMiddleware, getTicketById);
router.post(
  "/:id/message",
  authMiddleware,
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  addMessage,
);
// ==================== DELETE TICKET (USER + ADMIN) ====================
router.delete("/:ticketId", authMiddleware, deleteTicket);
// ==================== ADMIN ROUTES ====================
router.get("/", authMiddleware, isAdmin, getAllTickets);
router.get("/stats", authMiddleware, isAdmin, getTicketStats);
router.put("/:id/status", authMiddleware, isAdmin, updateTicketStatus);
router.delete("/:ticketId", authMiddleware, isAdmin, deleteTicket);
router.post(
  "/:id/admin-message",
  authMiddleware,
  isAdmin,
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  addMessage,
);

router.get("/download/:filename", async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, "../uploads", filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: "File not found." });
    }

    if (req.userId) {
      const ticket = await SupportTicket.findOne({
        "messages.attachments.filename": filename,
      });
      if (ticket) {
        const hiddenFor = Array.isArray(ticket.hiddenFor) ? ticket.hiddenFor : [];
        const hiddenEntry = hiddenFor.find(
          (h) => h.userId && h.userId.toString() === req.userId.toString()
        );
        if (hiddenEntry) {
          const msg = ticket.messages.find((m) =>
            m.attachments && m.attachments.some((a) => a.filename === filename)
          );
          if (msg && new Date(msg.timestamp) < new Date(hiddenEntry.hiddenAt)) {
            return res.status(403).json({
              success: false,
              message: "Access denied – this attachment is hidden.",
            });
          }
        }
      }
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error("Support file download error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
});


// ==================== GUEST ROUTES (NO AUTH) ====================
router.get("/guest/:ticketId", getGuestTicket);
router.post(
  "/guest/:ticketId/message",
  upload.array("attachments", MAX_UPLOAD_FILES),
  handleMulterError,
  addGuestMessage,
);
// ==================== MARK ALL AS READ (AUTH) ====================
router.post("/mark-read", authMiddleware, isAdmin, markAllAsRead);

module.exports = router;
