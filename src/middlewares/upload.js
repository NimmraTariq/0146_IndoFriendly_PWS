'use strict';

const multer = require('multer');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const storage = multer.memoryStorage();

const uploader = multer({
  storage,
  limits: {
    fileSize: env.storage.maxUploadSizeBytes,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(422, 'Unsupported file type. Only JPEG, PNG, and WEBP images are allowed.'));
    }
    return cb(null, true);
  },
});

function uploadSingleImage(fieldName = 'file') {
  return (req, res, next) => {
    uploader.single(fieldName)(req, res, (err) => {
      if (!err) return next();
      if (err instanceof ApiError) return next(err);
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(413, `File exceeds max size of ${env.storage.maxUploadSizeBytes} bytes`));
      }
      return next(new ApiError(422, err.message || 'File upload failed'));
    });
  };
}

module.exports = {
  ALLOWED_MIME_TYPES,
  uploadSingleImage,
};
