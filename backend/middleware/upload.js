const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure upload directory exists
const uploadDir = "uploads/";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Allowed MIME types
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

// Memory storage (buffer will be available AFTER filter, but we don't read it here)
const memoryStorage = multer.memoryStorage();

// File filter – only MIME + extension check (no buffer access)
const fileFilter = (req, file, cb) => {
  // 1. Check declared MIME type
  if (!ALLOWED_MIMES.includes(file.mimetype)) {
    return cb(new Error(`File type ${file.mimetype} is not allowed.`), false);
  }

  // 2. Basic extension check (optional but adds safety)
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeToExt = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/jpg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/gif": [".gif"],
    "image/webp": [".webp"],
    "application/pdf": [".pdf"],
    "application/msword": [".doc"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
      ".docx",
    ],
    "text/plain": [".txt"],
  };
  const allowedExts = mimeToExt[file.mimetype] || [];
  if (allowedExts.length && !allowedExts.includes(ext)) {
    return cb(
      new Error(
        `File extension ${ext} does not match declared MIME type ${file.mimetype}.`,
      ),
      false,
    );
  }

  cb(null, true);
};
// ✅ Define MAX_FILE_SIZE_BYTES BEFORE using it in multer limits
const MAX_FILE_SIZE_BYTES =
  parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // default 5MB
// Multer upload instance
const upload = multer({
  storage: memoryStorage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5 MB per file upload file size allow
  },
  fileFilter: fileFilter,
});

// Helper: Save validated files to disk (buffer is available here)
function saveUploadedFiles(files) {
  if (!files || files.length === 0) return [];

  const savedFiles = [];
  for (const file of files) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const filename = file.fieldname + "-" + uniqueSuffix + ext;
    const filePath = path.join(uploadDir, filename);

    // Write buffer to disk
    fs.writeFileSync(filePath, file.buffer);

    savedFiles.push({
      filename: filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      path: filePath,
      size: file.size,
      uploadedAt: new Date(),
    });
  }
  return savedFiles;
}

module.exports = {
  upload,
  saveUploadedFiles,
  MAX_FILE_SIZE_BYTES,
};
