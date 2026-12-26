'use strict';

function bodyObj(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function isPositiveInt(val) {
  const num = Number(val);
  return Number.isInteger(num) && num > 0;
}

function validateUploadMetadata(req) {
  const body = bodyObj(req);
  const errors = {};

  if (!req.file) {
    errors.file = 'An image file field named "file" is required';
  }

  if (body.place_id !== undefined && body.place_id !== null && String(body.place_id).trim() !== '') {
    if (!isPositiveInt(body.place_id)) {
      errors.place_id = 'place_id must be a positive integer';
    }
  }

  if (body.caption !== undefined && body.caption !== null) {
    if (typeof body.caption !== 'string' || body.caption.length > 255) {
      errors.caption = 'caption must be a string up to 255 characters';
    }
  }

  return errors;
}

function validateUpdateMedia(req) {
  const body = bodyObj(req);
  const errors = {};

  if (body.place_id === undefined && body.caption === undefined) {
    errors.body = 'At least one field (place_id, caption) is required';
    return errors;
  }

  if (body.place_id !== undefined && body.place_id !== null && !isPositiveInt(body.place_id)) {
    errors.place_id = 'place_id must be a positive integer or null';
  }

  if (body.caption !== undefined && body.caption !== null) {
    if (typeof body.caption !== 'string' || body.caption.length > 255) {
      errors.caption = 'caption must be a string up to 255 characters';
    }
  }

  return errors;
}

module.exports = {
  validateUploadMetadata,
  validateUpdateMedia,
};
