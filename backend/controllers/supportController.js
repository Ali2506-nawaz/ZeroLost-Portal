const SupportTicket = require("../models/SupportTicket");
const User = require("../models/User");
const { sendEmail } = require("./authController");
const { saveUploadedFiles } = require("../middleware/upload");
const mongoose = require("mongoose");
const path = require("path");
const bcrypt = require("bcryptjs"); // ✅ ADD THIS
const crypto = require("crypto"); // ✅ ADD THIS
const emailTemplates = require("../utils/emailTemplates");

// ==================== OTP SYSTEM FOR SUPPORT TICKETS ====================

// Cache for ticket OTPs (in-memory, like registration)
const ticketOtpCache = new Map();
const ticketOtpLockMap = new Map();

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function hashOTP(otp) {
  return await bcrypt.hash(otp, 10);
}

async function verifyOTP(plainOtp, hashedOtp) {
  if (!hashedOtp) return false;
  return await bcrypt.compare(plainOtp, hashedOtp);
}

function storeTicketOtpData(email, data) {
  const token = crypto.randomBytes(32).toString("hex");
  ticketOtpCache.set(token, { email, ...data, createdAt: Date.now() });
  // Auto delete after 10 minutes
  setTimeout(() => ticketOtpCache.delete(token), 10 * 60 * 1000);
  return token;
}

function getTicketOtpData(token) {
  return ticketOtpCache.get(token);
}

function deleteTicketOtpData(token) {
  ticketOtpCache.delete(token);
}

function getTicketOtpLockRemaining(email) {
  const lockUntil = ticketOtpLockMap.get(email);
  if (!lockUntil || lockUntil <= new Date()) {
    ticketOtpLockMap.delete(email);
    return 0;
  }
  return Math.ceil((lockUntil - new Date()) / 60000);
}

function isTicketOtpLocked(email) {
  return getTicketOtpLockRemaining(email) > 0;
}

function lockTicketOtp(email) {
  ticketOtpLockMap.set(email, new Date(Date.now() + 15 * 60 * 1000));
}

function unlockTicketOtp(email) {
  ticketOtpLockMap.delete(email);
}
// ========== UNREAD COUNT HELPER ==========
function computeUnreadCount(ticket, userId, role) {
  const lastReadAt = role === 'admin' ? ticket.adminLastReadAt : ticket.userLastReadAt;
  const isAdmin = role === 'admin';
  let count = 0;
  if (ticket.messages && Array.isArray(ticket.messages)) {
    for (const msg of ticket.messages) {
      const isMsgFromUser = !msg.isAdmin;
      if (isAdmin ? isMsgFromUser : msg.isAdmin) {
        if (!lastReadAt || new Date(msg.timestamp) > new Date(lastReadAt)) {
          count++;
        }
      }
    }
  }
  return count;
}

// ========== FILTERED TICKET HELPER ==========
async function getFilteredTicketForUser(ticketId, userId, isAdmin) {
  const ticket = await SupportTicket.findOne({ ticketId })
    .populate("user", "name email")
    .populate("messages.sender", "name email");
  if (!ticket) return null;

  if (userId) {
    const hiddenFor = ticket.hiddenFor || [];
    const hiddenEntry = hiddenFor.find(h => h.userId?.toString() === userId.toString());
    const hiddenAt = hiddenEntry ? hiddenEntry.hiddenAt : null;
    if (hiddenAt && Array.isArray(ticket.messages)) {
      ticket.messages = ticket.messages.filter(msg => new Date(msg.timestamp) >= new Date(hiddenAt));
    }
  }

  const unreadCount = computeUnreadCount(ticket, userId, isAdmin ? 'admin' : 'user');
  ticket.unreadCount = unreadCount;
  return ticket;
}
// ==================== SEND TICKET OTP ====================
const sendTicketOtp = async (req, res) => {
  try {
    const { email, subject, message, category, isAppeal } = req.body;
    const files = req.files || [];

    if (!email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Email, subject and message are required.",
      });
    }

    // Validate files if any
    if (files.length > 0) {
      const validation = validateSupportFiles(files);
      if (!validation.valid) {
        return res.status(400).json({
          success: false,
          message: "File validation failed",
          errors: validation.errors,
        });
      }
    }

    // Validate email format
    const emailRegex =
      /^(?!\.)(?!.*\.\.)([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+)\.([a-zA-Z]{2,})$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "❌ Please enter a valid email address (e.g., name@domain.com)",
      });
    }

    if (isTicketOtpLocked(email)) {
      const remaining = getTicketOtpLockRemaining(email);
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Please try again after ${remaining} minute(s).`,
      });
    }

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    const token = storeTicketOtpData(email, {
      subject,
      message,
      category: category || "general",
      isAppeal: isAppeal || false,
      otpHash,
      otpExpiry,
      otpAttempts: 0,
      files: files, // store multer file objects
    });

    // Send OTP email (HTML)
    const html = `
      <h2>🔐 Verify Your Support Ticket</h2>
      <p>Hello,</p>
      <p>You have requested to create a support ticket. Please use the following OTP to verify your email address:</p>
      <div style="background: #f4f4f4; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; border-radius: 8px; margin: 20px 0;">
        ${otp}
      </div>
      <p>This OTP is valid for <strong>5 minutes</strong>.</p>
      <p>If you did not request this, please ignore this email.</p>
      <hr>
      <p style="color: #888; font-size: 12px;">ZeroLost Support System</p>
    `;

    await sendEmail(email, "🔐 ZeroLost: Verify Your Support Ticket", html);

    res.status(200).json({
      success: true,
      message: "OTP sent to your email. Please verify to create ticket.",
      token: token,
      email: email,
    });
  } catch (error) {
    console.error("sendTicketOtp error:", error);
    res.status(500).json({ success: false, message: "Failed to send OTP." });
  }
};

// ==================== VERIFY TICKET OTP & CREATE TICKET ====================
const verifyTicketOtpAndCreate = async (req, res) => {
  try {
    const { token, otp } = req.body;

    if (!token || !otp) {
      return res.status(400).json({
        success: false,
        message: "Token and OTP are required.",
      });
    }

    // Get OTP data from cache
    const otpData = getTicketOtpData(token);
    if (!otpData) {
      return res.status(404).json({
        success: false,
        message: "OTP session expired or not found. Please try again.",
      });
    }

    const {
      email,
      subject,
      message,
      category,
      isAppeal,
      otpHash,
      otpExpiry,
      otpAttempts,
      files,
    } = otpData;

    // Check if OTP is locked for this email
    if (isTicketOtpLocked(email)) {
      const remaining = getTicketOtpLockRemaining(email);
      return res.status(423).json({
        success: false,
        message: `Too many failed OTP attempts. Please try again after ${remaining} minute(s).`,
      });
    }

    // Increment attempts
    otpData.otpAttempts = (otpAttempts || 0) + 1;
    ticketOtpCache.set(token, otpData);

    // Verify OTP
    const isValid = await verifyOTP(otp, otpHash);
    const isExpired = otpExpiry && new Date(otpExpiry) < new Date();

    if (!isValid || isExpired) {
      if (otpData.otpAttempts >= 5) {
        lockTicketOtp(email);
        deleteTicketOtpData(token);
        return res.status(423).json({
          success: false,
          message:
            "Too many failed OTP attempts. This email is locked for 15 minutes. Please try again later.",
        });
      }
      const attemptsLeft = 5 - otpData.otpAttempts;
      return res.status(400).json({
        success: false,
        message: `Invalid or expired OTP. ${attemptsLeft} attempt(s) remaining.`,
      });
    }

    // ✅ OTP Verified - Create Ticket
    unlockTicketOtp(email);
    deleteTicketOtpData(token);

    // Check if user exists with this email
    let user = await User.findOne({ email: email.toLowerCase() });
    let userId = null;
    let userName = email;

    if (user) {
      userId = user._id;
      userName = user.name;
    } else {
      // Check if guest user already exists
      let guestUser = await User.findOne({ email: email.toLowerCase() });

      if (guestUser) {
        userId = guestUser._id;
        userName = guestUser.name;
      } else {
        // Create a temporary guest user with unique contact
        const tempPassword = Math.random().toString(36).slice(-8);
        const uniqueContact = `000000000${Date.now().toString().slice(-5)}`;

        user = new User({
          name: email.split("@")[0] || "Guest",
          username: `guest_${Date.now()}`,
          email: email.toLowerCase(),
          contact: uniqueContact,
          cnic: `0000000000000${Date.now().toString().slice(-3)}`,
          password: require("bcryptjs").hashSync(tempPassword, 10),
          role: "user",
          isEmailVerified: true,
          isSuspended: false,
        });
        await user.save();
        userId = user._id;
        userName = user.name;
      }
    }

    // ✅ Save attachments if they exist
    let savedAttachments = [];
    if (files && files.length > 0) {
      savedAttachments = saveUploadedFiles(files);
    }

    // Create ticket with attachments
    const ticket = new SupportTicket({
      subject,
      category: category || "general",
      isAppeal: isAppeal || false,
      user: userId,
      guestEmail: email.toLowerCase(),
      status: "open",
      messages: [
        {
          sender: userId,
          senderName: email,
          text: message,
          attachments: savedAttachments, 
          isAdmin: false,
        },
      ],
    });

    await ticket.save();

    // Send email to admin
    const adminEmail =
      process.env.SUPER_ADMIN_EMAIL || "hammad.81007@gmail.com";

    const adminHtml = emailTemplates.supportNotificationTemplate({
      from: email,
      subject: subject,
      message: message,
      attachments: savedAttachments,
      conversationLink: 'http://localhost:5173/admin',
      isAdmin: true,
    });

    await sendEmail(
      adminEmail,
      `[Support] ${ticket.ticketId} - ${subject}`,
      adminHtml,
      email,   // replyTo = user's email
      email    // senderDisplayName = user's email
    );

    // Send confirmation to user
    const userHtml = `
      <h2>✅ Your Support Ticket has been created</h2>
      <p><strong>Ticket ID:</strong> ${ticket.ticketId}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      ${savedAttachments.length > 0 ? `<p><strong>Attachments:</strong> ${savedAttachments.length} file(s) uploaded</p>` : ""}
      <p>We will get back to you shortly. You can track and reply to your ticket by visiting the login page and using the "Track Ticket" option with your ticket ID and email.</p>
      <p><a href="http://localhost:5173/login">Go to Login Page</a></p>
    `;
    await sendEmail(
      email,
      `[Support] Ticket ${ticket.ticketId} Confirmation`,
      userHtml,
    );

    res.status(201).json({
      success: true,
      message: "Ticket created successfully.",
      data: ticket,
      ticketId: ticket.ticketId,
    });
  } catch (error) {
    console.error("verifyTicketOtpAndCreate error:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error. Please try again." });
  }
};

// ==================== RESEND TICKET OTP ====================
const resendTicketOtp = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Token is required.",
      });
    }

    const otpData = getTicketOtpData(token);
    if (!otpData) {
      return res.status(404).json({
        success: false,
        message: "OTP session expired. Please start over.",
      });
    }

    const { email, subject, message, category, isAppeal } = otpData;

    if (isTicketOtpLocked(email)) {
      const remaining = getTicketOtpLockRemaining(email);
      return res.status(423).json({
        success: false,
        message: `Too many failed attempts. Please try again after ${remaining} minute(s).`,
      });
    }

    // Generate new OTP
    const otp = generateOTP();
    const otpHash = await hashOTP(otp);
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    // Update OTP data
    otpData.otpHash = otpHash;
    otpData.otpExpiry = otpExpiry;
    otpData.otpAttempts = 0;
    ticketOtpCache.set(token, otpData);

    // Send new OTP email
    const html = `
      <h2>🔐 Resend: Verify Your Support Ticket</h2>
      <p>Hello,</p>
      <p>You have requested a new OTP for your support ticket. Please use the following OTP to verify your email address:</p>
      <div style="background: #f4f4f4; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; border-radius: 8px; margin: 20px 0;">
        ${otp}
      </div>
      <p>This OTP is valid for <strong>5 minutes</strong>.</p>
      <p>If you did not request this, please ignore this email.</p>
      <hr>
      <p style="color: #888; font-size: 12px;">ZeroLost Support System</p>
    `;

    await sendEmail(email, "🔐 ZeroLost: New OTP for Support Ticket", html);

    res.status(200).json({
      success: true,
      message: "New OTP sent to your email.",
    });
  } catch (error) {
    console.error("resendTicketOtp error:", error);
    res.status(500).json({ success: false, message: "Failed to resend OTP." });
  }
};
// ==================== FILE VALIDATION SYSTEM ====================

const ALLOWED_MIMES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

const MAX_TOTAL_FILES = 10;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

// ✅ Extension to friendly name mapping for error messages
const EXTENSION_NAMES = {
  ".jpg": "JPEG image",
  ".jpeg": "JPEG image",
  ".png": "PNG image",
  ".gif": "GIF image",
  ".webp": "WebP image",
  ".pdf": "PDF document",
  ".doc": "Word document",
  ".docx": "Word document",
  ".txt": "Text file",
  ".avif": "AVIF image",
  ".bmp": "BMP image",
  ".tiff": "TIFF image",
  ".tif": "TIFF image",
  ".svg": "SVG image",
  ".ico": "ICO image",
  ".heic": "HEIC image",
  ".heif": "HEIF image",
  ".raw": "RAW image",
  ".cr2": "CR2 image",
  ".nef": "NEF image",
  ".xls": "Excel spreadsheet",
  ".xlsx": "Excel spreadsheet",
  ".csv": "CSV file",
  ".ppt": "PowerPoint presentation",
  ".pptx": "PowerPoint presentation",
  ".mp4": "MP4 video",
  ".mov": "MOV video",
  ".avi": "AVI video",
  ".mkv": "MKV video",
  ".wmv": "WMV video",
  ".flv": "FLV video",
  ".webm": "WEBM video",
  ".m4v": "M4V video",
  ".mpg": "MPG video",
  ".mpeg": "MPEG video",
  ".mp3": "MP3 audio",
  ".wav": "WAV audio",
  ".aac": "AAC audio",
  ".flac": "FLAC audio",
  ".ogg": "OGG audio",
  ".wma": "WMA audio",
  ".m4a": "M4A audio",
  ".zip": "ZIP archive",
  ".rar": "RAR archive",
  ".7z": "7Z archive",
  ".tar": "TAR archive",
  ".gz": "GZ archive",
  ".bz2": "BZ2 archive",
  ".js": "JavaScript file",
  ".jsx": "JSX file",
  ".ts": "TypeScript file",
  ".tsx": "TSX file",
  ".html": "HTML file",
  ".css": "CSS file",
  ".scss": "SCSS file",
  ".json": "JSON file",
  ".xml": "XML file",
  ".py": "Python file",
  ".java": "Java file",
  ".cpp": "C++ file",
  ".c": "C file",
  ".php": "PHP file",
  ".rb": "Ruby file",
  ".go": "Go file",
  ".rs": "Rust file",
  ".swift": "Swift file",
  ".kt": "Kotlin file",
  ".exe": "Executable file",
  ".msi": "Installer file",
  ".app": "Application file",
  ".deb": "DEB package",
  ".rpm": "RPM package",
  ".dmg": "DMG file",
};

// ✅ Specific error messages for unsupported types
const UNSUPPORTED_ERROR_MESSAGES = {
  // Images
  ".avif": "AVIF images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".bmp": "BMP images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".tiff": "TIFF images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".tif": "TIFF images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".svg": "SVG images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".ico": "ICO images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".heic": "HEIC images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".heif": "HEIF images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".raw": "RAW images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".cr2": "CR2 images are not supported. Please use JPG, PNG, GIF, or WebP.",
  ".nef": "NEF images are not supported. Please use JPG, PNG, GIF, or WebP.",

  // Spreadsheets
  ".xls":
    "Excel files (.xls) are not supported. Please upload PDF, Word, or text files.",
  ".xlsx":
    "Excel files (.xlsx) are not supported. Please upload PDF, Word, or text files.",
  ".csv":
    "CSV files are not supported. Please upload PDF, Word, or text files.",

  // Presentations
  ".ppt":
    "PowerPoint files (.ppt) are not supported. Please upload PDF, Word, or text files.",
  ".pptx":
    "PowerPoint files (.pptx) are not supported. Please upload PDF, Word, or text files.",

  // Videos
  ".mp4":
    "MP4 videos are not supported. Please upload images or documents only.",
  ".mov":
    "MOV videos are not supported. Please upload images or documents only.",
  ".avi":
    "AVI videos are not supported. Please upload images or documents only.",
  ".mkv":
    "MKV videos are not supported. Please upload images or documents only.",
  ".wmv":
    "WMV videos are not supported. Please upload images or documents only.",
  ".flv":
    "FLV videos are not supported. Please upload images or documents only.",
  ".webm":
    "WEBM videos are not supported. Please upload images or documents only.",
  ".m4v":
    "M4V videos are not supported. Please upload images or documents only.",
  ".mpg":
    "MPG videos are not supported. Please upload images or documents only.",
  ".mpeg":
    "MPEG videos are not supported. Please upload images or documents only.",

  // Audio
  ".mp3":
    "MP3 audio files are not supported. Please upload images or documents only.",
  ".wav":
    "WAV audio files are not supported. Please upload images or documents only.",
  ".aac":
    "AAC audio files are not supported. Please upload images or documents only.",
  ".flac":
    "FLAC audio files are not supported. Please upload images or documents only.",
  ".ogg":
    "OGG audio files are not supported. Please upload images or documents only.",
  ".wma":
    "WMA audio files are not supported. Please upload images or documents only.",
  ".m4a":
    "M4A audio files are not supported. Please upload images or documents only.",

  // Archives
  ".zip":
    "ZIP archives are not supported. Please upload images or documents only.",
  ".rar":
    "RAR archives are not supported. Please upload images or documents only.",
  ".7z":
    "7Z archives are not supported. Please upload images or documents only.",
  ".tar":
    "TAR archives are not supported. Please upload images or documents only.",
  ".gz":
    "GZ archives are not supported. Please upload images or documents only.",
  ".bz2":
    "BZ2 archives are not supported. Please upload images or documents only.",

  // Code
  ".js":
    "JavaScript files are not supported. Please upload images or documents only.",
  ".jsx":
    "JSX files are not supported. Please upload images or documents only.",
  ".ts":
    "TypeScript files are not supported. Please upload images or documents only.",
  ".tsx":
    "TSX files are not supported. Please upload images or documents only.",
  ".html":
    "HTML files are not supported. Please upload images or documents only.",
  ".css":
    "CSS files are not supported. Please upload images or documents only.",
  ".scss":
    "SCSS files are not supported. Please upload images or documents only.",
  ".json":
    "JSON files are not supported. Please upload images or documents only.",
  ".xml":
    "XML files are not supported. Please upload images or documents only.",
  ".py":
    "Python files are not supported. Please upload images or documents only.",
  ".java":
    "Java files are not supported. Please upload images or documents only.",
  ".cpp":
    "C++ files are not supported. Please upload images or documents only.",
  ".c": "C files are not supported. Please upload images or documents only.",
  ".php":
    "PHP files are not supported. Please upload images or documents only.",
  ".rb":
    "Ruby files are not supported. Please upload images or documents only.",
  ".go": "Go files are not supported. Please upload images or documents only.",
  ".rs":
    "Rust files are not supported. Please upload images or documents only.",
  ".swift":
    "Swift files are not supported. Please upload images or documents only.",
  ".kt":
    "Kotlin files are not supported. Please upload images or documents only.",

  // Executables
  ".exe": "Executable files (.exe) are not supported for security reasons.",
  ".msi": "Installer files (.msi) are not supported for security reasons.",
  ".app": "Application files (.app) are not supported for security reasons.",
  ".deb": "DEB packages are not supported for security reasons.",
  ".rpm": "RPM packages are not supported for security reasons.",
  ".dmg": "DMG files are not supported for security reasons.",
};

// ✅ Simplified validation function
function validateSupportFiles(files) {
  const errors = [];

  if (!files || files.length === 0) {
    return { valid: true, errors: [] };
  }

  // Check max files
  if (files.length > MAX_TOTAL_FILES) {
    return {
      valid: false,
      errors: [`You can only upload up to ${MAX_TOTAL_FILES} files.`],
    };
  }

  // Check each file
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const fileName = file.originalname || `File ${i + 1}`;
    const fileSize = file.size;
    const ext = path.extname(fileName).toLowerCase();
    const mimeType = file.mimetype;

    // 1. Check file size (5MB max)
    if (fileSize > MAX_FILE_SIZE_BYTES) {
      const sizeMB = (fileSize / (1024 * 1024)).toFixed(2);
      errors.push(`"${fileName}" is ${sizeMB}MB (max 5MB allowed)`);
      continue;
    }

    // 2. Check if MIME type is allowed
    if (!ALLOWED_MIMES.includes(mimeType)) {
      // Specific error for known unsupported types
      if (UNSUPPORTED_ERROR_MESSAGES[ext]) {
        errors.push(`"${fileName}": ${UNSUPPORTED_ERROR_MESSAGES[ext]}`);
      } else {
        // Generic error
        errors.push(
          `"${fileName}" (${ext || "unknown"}) is not supported. Allowed: JPG, PNG, GIF, WebP, PDF, DOC, DOCX, TXT`,
        );
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors: errors,
  };
}
// ==================== CREATE TICKET ====================
const createTicket = async (req, res) => {
  try {
    const { subject, message, category, isAppeal } = req.body;
    const userId = req.userId;
    const attachments =
      req.files && req.files.length ? saveUploadedFiles(req.files) : [];

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Subject and message are required.",
      });
    }

    // Get user info
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    const ticket = new SupportTicket({
      subject,
      category: category || "general",
      isAppeal: isAppeal || false,
      user: userId,
      status: "open",
      messages: [
        {
          sender: userId,
          senderName: user.name,
          text: message,
          attachments,
          isAdmin: false,
        },
      ],
    });

    await ticket.save();

    // Send email notification to admin
    const adminEmail =
      process.env.SUPER_ADMIN_EMAIL || "hammad.81007@gmail.com";

    const adminHtml = emailTemplates.supportNotificationTemplate({
      from: `${user.name} (${user.email})`,
      subject: subject,
      message: message,
      attachments: attachments,
      conversationLink: 'http://localhost:5173/admin',
      isAdmin: true,
    });

    await sendEmail(
      adminEmail,
      `[Support] ${ticket.ticketId} - ${subject}`,
      adminHtml,
      user.email,   // replyTo
      user.email    // senderDisplayName
    );

    res.status(201).json({
      success: true,
      message: "Ticket created successfully.",
      data: ticket,
      ticketId: ticket.ticketId,
    });
  } catch (error) {
    console.error("createTicket error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ==================== PUBLIC TICKET (NO AUTH) ====================
const createPublicTicket = async (req, res) => {
  try {
    const { email, subject, message, category, isAppeal } = req.body;
    // ✅ STEP 1: VALIDATE FILES FIRST (before saving)
    const files = req.files || [];
    const validation = validateSupportFiles(files);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "File validation failed",
        errors: validation.errors,
      });
    }
    const attachments =
      req.files && req.files.length ? saveUploadedFiles(req.files) : [];

    // ✅ EMAIL VALIDATION
    if (!email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "Email, subject and message are required.",
      });
    }

    // ✅ Validate email format
    const emailRegex =
      /^(?!\.)(?!.*\.\.)([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+)\.([a-zA-Z]{2,})$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message:
          "❌ Please enter a valid email address (e.g., name@domain.com)",
      });
    }

    // Check if user exists with this email
    let user = await User.findOne({ email: email.toLowerCase() });
    let userId = null;
    let userName = email;

    if (user) {
      userId = user._id;
      userName = user.name;
    } else {
      // ✅ Check if guest user already exists with this email (case-insensitive)
      let guestUser = await User.findOne({ email: email.toLowerCase() });

      if (guestUser) {
        userId = guestUser._id;
        userName = guestUser.name;
      } else {
        // Create a temporary guest user with unique contact
        const tempPassword = Math.random().toString(36).slice(-8);
        const uniqueContact = `000000000${Date.now().toString().slice(-5)}`;

        user = new User({
          name: email.split("@")[0] || "Guest",
          username: `guest_${Date.now()}`,
          email: email.toLowerCase(),
          contact: uniqueContact, // ✅ UNIQUE CONTACT
          cnic: `0000000000000${Date.now().toString().slice(-3)}`, // ✅ UNIQUE CNIC
          password: require("bcryptjs").hashSync(tempPassword, 10),
          role: "user",
          isEmailVerified: true,
          isSuspended: false,
        });
        await user.save();
        userId = user._id;
        userName = user.name;
      }
    }

    const ticket = new SupportTicket({
      subject,
      category: category || "general",
      isAppeal: isAppeal || false,
      user: userId,
      guestEmail: email.toLowerCase(),
      status: "open",
      messages: [
        {
          sender: userId,
          senderName: email,
          text: message,
          attachments,
          isAdmin: false,
        },
      ],
    });

    await ticket.save();
    // Send email to admin
    const adminEmail =
      process.env.SUPER_ADMIN_EMAIL || "hammad.81007@gmail.com";

    const adminHtml = emailTemplates.supportNotificationTemplate({
      from: email,
      subject: subject,
      message: message,
      attachments: attachments,
      conversationLink: 'http://localhost:5173/admin',
      isAdmin: true,
    });

    await sendEmail(
      adminEmail,
      `[Support] ${ticket.ticketId} - ${subject}`,
      adminHtml,
      email,   // replyTo
      email    // senderDisplayName
    );

    // Send confirmation to user
    const userHtml = `
  <h2>✅ Your Support Ticket has been created</h2>
  <p><strong>Ticket ID:</strong> ${ticket.ticketId}</p>
  <p><strong>Subject:</strong> ${subject}</p>
  <p>We will get back to you shortly. You can track and reply to your ticket by visiting the login page and using the "Track Ticket" option with your ticket ID and email.</p>
  <p><a href="http://localhost:5173/login">Go to Login Page</a></p>
`;
    await sendEmail(
      email,
      `[Support] Ticket ${ticket.ticketId} Confirmation`,
      userHtml,
    );

    res.status(201).json({
      success: true,
      message: "Ticket created successfully.",
      data: ticket,
      ticketId: ticket.ticketId,
    });
  } catch (error) {
    console.error("createPublicTicket error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ==================== ADD MESSAGE TO TICKET ====================
const addMessage = async (req, res) => {
  try {
    const ticketId = req.params.id;
    const { text } = req.body;
    const userId = req.userId;
    const files = req.files || [];
    const validation = validateSupportFiles(files);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "File validation failed",
        errors: validation.errors,
      });
    }
    const attachments =
      req.files && req.files.length ? saveUploadedFiles(req.files) : [];

    if (!text) {
      return res
        .status(400)
        .json({ success: false, message: "Message is required." });
    }

    const ticket = await SupportTicket.findOne({ ticketId });
    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: "Ticket not found." });
    }

    // Check if user is authorized (ticket owner or admin)
    const isAdmin = req.admin ? true : false;
    const isOwner = ticket.user.toString() === userId.toString();

    if (!isAdmin && !isOwner) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized." });
    }

    const user = await User.findById(userId);

    const message = {
      sender: userId,
      senderName: user ? user.name : "User",
      text,
      attachments,
      isAdmin: isAdmin,
      senderEmail: isAdmin
        ? process.env.SUPER_ADMIN_EMAIL || "hammad.81007@gmail.com"
        : user?.email,
    };
    if (isAdmin) {
      message.senderEmail =
        process.env.SUPER_ADMIN_EMAIL || "hammad.81007@gmail.com";
      message.senderName = "Admin"; // Optional: use "Admin" as display name
    }
    ticket.messages.push(message);
    ticket.status = isAdmin ? "in-progress" : "open";
    await ticket.save();

    // Send notification to the other party
    const recipientId = isAdmin
      ? ticket.user
      : (await User.findOne({ role: "admin" }))._id;
    const recipient = await User.findById(recipientId);
    if (recipient) {
      const subject = `[Support] Reply on Ticket ${ticket.ticketId}`;
      const html = emailTemplates.supportNotificationTemplate({
        from: isAdmin ? "Admin" : user ? user.name : "User",
        subject: ticket.subject,
        message: text,
        attachments: attachments,
        conversationLink: `http://localhost:5173${isAdmin ? '/admin' : '/dashboard'}`,
        isAdmin: false,
      });
      await sendEmail(
        recipient.email,
        subject,
        html,
        user?.email,   // replyTo = user's email
        user?.email    // senderDisplayName
      );
    }

    const filteredTicket = await getFilteredTicketForUser(ticketId, userId, isAdmin);
    res.status(200).json({
      success: true,
      message: "Message added successfully.",
      data: filteredTicket,
    });
  } catch (error) {
    console.error("addMessage error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};
// ==================== GUEST: GET TICKET BY ID + EMAIL ====================
const getGuestTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { email } = req.query;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    }

    const ticket = await SupportTicket.findOne({ ticketId });
    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: "Ticket not found." });
    }

    // Check if email matches either guestEmail or the user's email
    const user = await User.findOne({ email: email.toLowerCase() });
    const isMatch =
      ticket.guestEmail === email.toLowerCase() ||
      (user && ticket.user.toString() === user._id.toString());

    if (!isMatch) {
      return res
        .status(403)
        .json({ success: false, message: "Email does not match this ticket." });
    }

    res.status(200).json({ success: true, data: ticket });
  } catch (error) {
    console.error("getGuestTicket error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ==================== GUEST: ADD MESSAGE TO TICKET ====================
const addGuestMessage = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { email, text } = req.body;
    const files = req.files || [];
    const validation = validateSupportFiles(files);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "File validation failed",
        errors: validation.errors,
      });
    }
    const attachments =
      req.files && req.files.length ? saveUploadedFiles(req.files) : [];

    if (!email || !text) {
      return res
        .status(400)
        .json({ success: false, message: "Email and message are required." });
    }

    const ticket = await SupportTicket.findOne({ ticketId });
    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: "Ticket not found." });
    }

    // Validate email
    const user = await User.findOne({ email: email.toLowerCase() });
    const isMatch =
      ticket.guestEmail === email.toLowerCase() ||
      (user && ticket.user.toString() === user._id.toString());
    if (!isMatch) {
      return res
        .status(403)
        .json({ success: false, message: "Email does not match this ticket." });
    }

    const message = {
      sender: user ? user._id : null,
      senderName: email,
      text,
      attachments,
      isAdmin: false,
    };

    ticket.messages.push(message);
    ticket.status = "open"; // or "in-progress" based on your logic
    await ticket.save();

    // Notify admin
    const adminEmail =
      process.env.SUPER_ADMIN_EMAIL || "hammad.81007@gmail.com";

    const adminHtml = emailTemplates.supportNotificationTemplate({
      from: email,
      subject: ticket.subject,
      message: text,
      attachments: attachments,
      conversationLink: 'http://localhost:5173/admin',
      isAdmin: true,
    });

    await sendEmail(
      adminEmail,
      `[Support] New Reply on ${ticket.ticketId}`,
      adminHtml,
      email,   // replyTo = guest's email
      email    // senderDisplayName
    );

    const filteredTicket = await getFilteredTicketForUser(ticketId, null, false);
    res.status(200).json({
      success: true,
      message: "Reply sent successfully.",
      data: filteredTicket,
    });
  } catch (error) {
    console.error("addGuestMessage error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};
// ==================== GET USER TICKETS ====================
const getUserTickets = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(400).json({ success: false, message: "User ID missing" });
    }

    let tickets = await SupportTicket.find({ user: userId })
      .sort({ updatedAt: -1 })
      .lean();

    console.log(`📊 getUserTickets: Found ${tickets.length} tickets for user ${userId}`);

    // Filter hidden tickets (keep your existing logic)
    const filteredTickets = tickets
      .filter((ticket) => {
        const hiddenFor = Array.isArray(ticket.hiddenFor) ? ticket.hiddenFor : [];
        const hiddenEntry = hiddenFor.find(
          (h) => h.userId && h.userId.toString() === userId.toString()
        );
        if (!hiddenEntry) return true;

        let latestMsgTime = null;
        if (Array.isArray(ticket.messages) && ticket.messages.length > 0) {
          latestMsgTime = ticket.messages.reduce((max, msg) => {
            const ts = new Date(msg.timestamp);
            return ts > max ? ts : max;
          }, new Date(0));
        }

        if (!latestMsgTime || latestMsgTime <= new Date(hiddenEntry.hiddenAt)) {
          return false;
        }
        return true;
      })
      .map((ticket) => {
        // Filter messages after hiddenAt
        const hiddenFor = Array.isArray(ticket.hiddenFor) ? ticket.hiddenFor : [];
        const hiddenEntry = hiddenFor.find(
          (h) => h.userId && h.userId.toString() === userId.toString()
        );
        if (hiddenEntry && Array.isArray(ticket.messages)) {
          const hiddenAt = new Date(hiddenEntry.hiddenAt);
          ticket.messages = ticket.messages.filter(
            (msg) => new Date(msg.timestamp) >= hiddenAt
          );
        }

        // 👇 ADD UNREAD COUNT
        const unreadCount = computeUnreadCount(ticket, userId, 'user');
        ticket.unreadCount = unreadCount;
        return ticket;
      });

    const totalUnread = filteredTickets.reduce((sum, t) => sum + (t.unreadCount || 0), 0);
    console.log(`✅ getUserTickets: After filter, ${filteredTickets.length} tickets remain, totalUnread=${totalUnread}`);
    res.status(200).json({ success: true, data: filteredTickets, totalUnread });
  } catch (error) {
    console.error("❌ getUserTickets error:", error);
    res.status(500).json({ success: false, message: "Server error: " + error.message });
  }
};

// ==================== GET TICKET BY ID ====================
const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    const user = await User.findById(userId).select('role');
    const isAdmin = user && user.role === 'admin';

    console.log("🔍 getTicketById called with ticketId:", id, "userId:", userId, "isAdmin:", isAdmin);

    // First, find the ticket
    const ticket = await SupportTicket.findOne({ ticketId: id });
    if (!ticket) {
      console.log("❌ Ticket not found:", id);
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }

    // Authorization check (keep your existing logic)
    // Inside getTicketById, after finding the ticket:
    let authorized = false;
    if (isAdmin) {
      authorized = true;
    } else if (ticket.user && ticket.user.toString() === userId.toString()) {
      authorized = true;
    } else if (ticket.guestEmail) {
      const user = await User.findById(userId).select("email");
      if (user && user.email.toLowerCase() === ticket.guestEmail.toLowerCase()) {
        authorized = true;
      }
    }

    if (!authorized) {
      console.log("🚫 Not authorized.");
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    // 👇 UPDATE LAST READ TIMESTAMP BEFORE FETCHING
    const updateField = isAdmin ? 'adminLastReadAt' : 'userLastReadAt';
    await SupportTicket.findOneAndUpdate(
      { ticketId: id },
      { [updateField]: new Date() },
      { timestamps: false }
    );

    // Populate user details
    const populatedTicket = await SupportTicket.findOne({ ticketId: id })
      .populate("user", "name email")
      .populate("messages.sender", "name email");

    if (!populatedTicket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }

    // Filter hidden messages (keep your existing logic)
    const hiddenFor = populatedTicket.hiddenFor || [];
    const hiddenEntry = hiddenFor.find(
      (h) => h.userId && h.userId.toString() === userId.toString()
    );
    const hiddenAt = hiddenEntry ? hiddenEntry.hiddenAt : null;

    if (hiddenAt && Array.isArray(populatedTicket.messages)) {
      populatedTicket.messages = populatedTicket.messages.filter(
        (msg) => new Date(msg.timestamp) >= new Date(hiddenAt)
      );
    }

    // 👇 RECOMPUTE UNREAD COUNT AFTER MARKING READ
    const unreadCount = computeUnreadCount(populatedTicket, userId, isAdmin ? 'admin' : 'user');
    populatedTicket.unreadCount = unreadCount;

    res.status(200).json({ success: true, data: populatedTicket });
  } catch (error) {
    console.error("❌ getTicketById error:", error);
    res.status(500).json({ success: false, message: "Server error: " + error.message });
  }
};

// ==================== ADMIN: GET ALL TICKETS ====================
const getAllTickets = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { ticketId: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
        { guestEmail: { $regex: search, $options: "i" } },
      ];
    }

    let tickets = await SupportTicket.find(filter)
      .populate("user", "name email username")
      .populate("assignedTo", "name email")
      .sort({ updatedAt: -1 })
      .lean();

    const adminId = req.userId;
    console.log(`📊 getAllTickets: Found ${tickets.length} total tickets`);

    // Filter hidden tickets (keep your existing logic, we just add unread count)
    const filteredTickets = tickets
      .filter((ticket) => {
        const hiddenFor = Array.isArray(ticket.hiddenFor) ? ticket.hiddenFor : [];
        const hiddenEntry = hiddenFor.find(
          (h) => h.userId && h.userId.toString() === adminId.toString()
        );
        if (!hiddenEntry) return true;

        let latestMsgTime = null;
        if (Array.isArray(ticket.messages) && ticket.messages.length > 0) {
          latestMsgTime = ticket.messages.reduce((max, msg) => {
            const ts = new Date(msg.timestamp);
            return ts > max ? ts : max;
          }, new Date(0));
        }

        if (!latestMsgTime || latestMsgTime <= new Date(hiddenEntry.hiddenAt)) {
          return false;
        }
        return true;
      })
      .map((ticket) => {
        // Filter messages after hiddenAt (keep your existing logic)
        const hiddenFor = Array.isArray(ticket.hiddenFor) ? ticket.hiddenFor : [];
        const hiddenEntry = hiddenFor.find(
          (h) => h.userId && h.userId.toString() === adminId.toString()
        );
        if (hiddenEntry && Array.isArray(ticket.messages)) {
          const hiddenAt = new Date(hiddenEntry.hiddenAt);
          ticket.messages = ticket.messages.filter(
            (msg) => new Date(msg.timestamp) >= hiddenAt
          );
        }

        // 👇 ADD UNREAD COUNT
        const unreadCount = computeUnreadCount(ticket, adminId, 'admin');
        ticket.unreadCount = unreadCount;
        return ticket;
      });

    const totalUnread = filteredTickets.reduce((sum, t) => sum + (t.unreadCount || 0), 0);
    console.log(`✅ getAllTickets: After filter, ${filteredTickets.length} tickets remain, totalUnread=${totalUnread}`);

    res.status(200).json({ success: true, data: filteredTickets, totalUnread });
  } catch (error) {
    console.error("❌ getAllTickets error:", error);
    res.status(500).json({ success: false, message: "Server error: " + error.message });
  }
};

// ==================== ADMIN: UPDATE TICKET STATUS ====================
const updateTicketStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assignedTo } = req.body;

    const ticket = await SupportTicket.findOne({ ticketId: id });
    if (!ticket) {
      return res
        .status(404)
        .json({ success: false, message: "Ticket not found." });
    }

    if (status) ticket.status = status;
    if (priority) ticket.priority = priority;
    if (assignedTo) ticket.assignedTo = assignedTo;

    await ticket.save();

    res.status(200).json({
      success: true,
      message: "Ticket updated successfully.",
      data: ticket,
    });
  } catch (error) {
    console.error("updateTicketStatus error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ==================== ADMIN: GET TICKET STATS ====================
const getTicketStats = async (req, res) => {
  try {
    const total = await SupportTicket.countDocuments();
    const open = await SupportTicket.countDocuments({ status: "open" });
    const inProgress = await SupportTicket.countDocuments({
      status: "in-progress",
    });
    const resolved = await SupportTicket.countDocuments({ status: "resolved" });
    const closed = await SupportTicket.countDocuments({ status: "closed" });

    res.status(200).json({
      success: true,
      data: { total, open, inProgress, resolved, closed },
    });
  } catch (error) {
    console.error("getTicketStats error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};
/// ==================== DELETE TICKET (HIDE WITH TIMESTAMP, NO updatedAt CHANGE) ====================
const deleteTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const userId = req.userId;

    const ticket = await SupportTicket.findOne({ ticketId });
    if (!ticket) {
      return res.status(404).json({ success: false, message: "Ticket not found." });
    }

    const user = await User.findById(userId).select("role").lean();
    const isAdmin = user?.role === "admin";
    if (!isAdmin && ticket.user?.toString() !== userId?.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    // Sanitize hiddenFor – remove any entries with missing userId
    let hiddenFor = (ticket.hiddenFor || []).filter(h => h.userId != null);

    const existingIndex = hiddenFor.findIndex(
      (h) => h.userId.toString() === userId.toString()
    );

    if (existingIndex !== -1) {
      hiddenFor[existingIndex].hiddenAt = new Date();
    } else {
      hiddenFor.push({ userId, hiddenAt: new Date() });
    }

    await SupportTicket.findOneAndUpdate(
      { ticketId },
      {
        $set: {
          hiddenFor: hiddenFor,
          updatedAt: ticket.updatedAt,
        },
      },
      { new: true, timestamps: false }
    );

    res.status(200).json({ success: true, message: "Ticket hidden from your view." });
  } catch (error) {
    console.error("❌ deleteTicket error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

// ==================== MARK ALL AS READ ====================
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.userId;
    const isAdmin = req.admin ? true : false;

    if (isAdmin) {
      // Admin: mark all tickets as read
      await SupportTicket.updateMany({}, { adminLastReadAt: new Date() });
    } else {
      // User: mark only tickets where user is involved
      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }
      await SupportTicket.updateMany(
        {
          $or: [
            { user: userId },
            { guestEmail: user.email.toLowerCase() }
          ]
        },
        { userLastReadAt: new Date() }
      );
    }

    res.status(200).json({ success: true, message: "All messages marked as read." });
  } catch (error) {
    console.error("markAllAsRead error:", error);
    res.status(500).json({ success: false, message: "Server error." });
  }
};
module.exports = {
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
};
