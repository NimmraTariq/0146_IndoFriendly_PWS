'use strict';

function bodyObj(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function validateCreateBookmark(req) {
  const body = bodyObj(req);
  const errors = {};

  const placeId = Number(body.place_id);
  if (!Number.isInteger(placeId) || placeId <= 0) {
    errors.place_id = 'place_id must be a positive integer';
  }

  if (body.note !== undefined && body.note !== null) {
    if (typeof body.note !== 'string' || body.note.length > 500) {
      errors.note = 'Note must be a string up to 500 characters';
    }
  }

  return errors;
}

function validateUpdateBookmark(req) {
  const body = bodyObj(req);
  const errors = {};

  if (body.note === undefined) {
    errors.note = 'note is required';
    return errors;
  }

  if (body.note !== null && (typeof body.note !== 'string' || body.note.length > 500)) {
    errors.note = 'Note must be a string up to 500 characters';
  }

  return errors;
}

module.exports = {
  validateCreateBookmark,
  validateUpdateBookmark,
};
