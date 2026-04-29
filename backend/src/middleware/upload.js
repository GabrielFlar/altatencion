/**
 * File Upload Middleware (Multer)
 * Security: validates file types, limits size, uses random filenames
 */
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const { config } = require('../config/environment');

// Allowed MIME types
const ALLOWED_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  video: ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/webm'],
  document: ['application/pdf'],
};

const ALL_ALLOWED = [
  ...ALLOWED_TYPES.image,
  ...ALLOWED_TYPES.video,
  ...ALLOWED_TYPES.document,
];

// Ensure upload directory exists
const uploadDir = path.resolve(config.upload.dir);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage: random filenames to prevent directory traversal
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    // Whitelist extensions
    const safeExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.mpeg', '.mov', '.webm', '.pdf'];
    if (!safeExtensions.includes(ext)) {
      return cb(new Error('Extensión de archivo no permitida'));
    }
    const uniqueName = `${crypto.randomBytes(16).toString('hex')}${ext}`;
    cb(null, uniqueName);
  },
});

// File filter: validate MIME type
function fileFilter(_req, file, cb) {
  if (ALL_ALLOWED.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Tipo de archivo no permitido: ${file.mimetype}`), false);
  }
}

/**
 * Determine file type category from MIME type
 */
function getFileType(mimetype) {
  if (ALLOWED_TYPES.image.includes(mimetype)) return 'image';
  if (ALLOWED_TYPES.video.includes(mimetype)) return 'video';
  if (ALLOWED_TYPES.document.includes(mimetype)) return 'document';
  return 'document';
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.upload.maxFileSize,
    files: 10,
  },
});

module.exports = { upload, getFileType, ALLOWED_TYPES };
