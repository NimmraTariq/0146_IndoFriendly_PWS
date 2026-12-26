'use strict';

const ALLOWED_PRICE_LEVELS = ['BUDGET', 'MODERATE', 'PREMIUM'];

function bodyObj(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function isPositiveInt(val) {
  const num = Number(val);
  return Number.isInteger(num) && num > 0;
}

function validateOptionalStrings(body, errors) {
  const limits = {
    country_or_cuisine: 80,
    taste_tag: 50,
    opening_hours: 100,
    contact_info: 100,
  };
  for (const [field, max] of Object.entries(limits)) {
    if (body[field] !== undefined && body[field] !== null) {
      if (typeof body[field] !== 'string' || body[field].trim().length > max) {
        errors[field] = `${field} must be a string up to ${max} characters`;
      }
    }
  }
}

function validateTagIds(body, errors) {
  if (body.tagIds !== undefined) {
    if (!Array.isArray(body.tagIds) || !body.tagIds.every((id) => isPositiveInt(id))) {
      errors.tagIds = 'tagIds must be an array of positive integer IDs';
    }
  }
}

function validateCreatePlace(req) {
  const body = bodyObj(req);
  const errors = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 3 || name.length > 150) {
    errors.name = 'Name must be between 3 and 150 characters';
  }

  if (!isPositiveInt(body.category_id)) {
    errors.category_id = 'category_id must be a positive integer';
  }

  const address = typeof body.address === 'string' ? body.address.trim() : '';
  if (!address || address.length > 255) {
    errors.address = 'Address is required (max 255 characters)';
  }

  const area = typeof body.area === 'string' ? body.area.trim() : '';
  if (!area || area.length > 100) {
    errors.area = 'Area is required (max 100 characters)';
  }

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (!description) {
    errors.description = 'Description is required';
  }

  const priceLevel = typeof body.price_level === 'string' ? body.price_level.trim().toUpperCase() : '';
  if (!ALLOWED_PRICE_LEVELS.includes(priceLevel)) {
    errors.price_level = `price_level must be one of: ${ALLOWED_PRICE_LEVELS.join(', ')}`;
  }

  validateOptionalStrings(body, errors);
  validateTagIds(body, errors);

  return errors;
}

function validateUpdatePlace(req) {
  const body = bodyObj(req);
  const errors = {};

  if (Object.keys(body).length === 0) {
    errors.body = 'At least one field is required for update';
    return errors;
  }

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 3 || name.length > 150) {
      errors.name = 'Name must be between 3 and 150 characters';
    }
  }

  if (body.category_id !== undefined && !isPositiveInt(body.category_id)) {
    errors.category_id = 'category_id must be a positive integer';
  }

  if (body.address !== undefined) {
    const address = typeof body.address === 'string' ? body.address.trim() : '';
    if (!address || address.length > 255) {
      errors.address = 'Address must be between 1 and 255 characters';
    }
  }

  if (body.area !== undefined) {
    const area = typeof body.area === 'string' ? body.area.trim() : '';
    if (!area || area.length > 100) {
      errors.area = 'Area must be between 1 and 100 characters';
    }
  }

  if (body.description !== undefined) {
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    if (!description) {
      errors.description = 'Description cannot be empty';
    }
  }

  if (body.price_level !== undefined) {
    const priceLevel = typeof body.price_level === 'string' ? body.price_level.trim().toUpperCase() : '';
    if (!ALLOWED_PRICE_LEVELS.includes(priceLevel)) {
      errors.price_level = `price_level must be one of: ${ALLOWED_PRICE_LEVELS.join(', ')}`;
    }
  }

  validateOptionalStrings(body, errors);
  validateTagIds(body, errors);

  return errors;
}

module.exports = {
  ALLOWED_PRICE_LEVELS,
  validateCreatePlace,
  validateUpdatePlace,
};
