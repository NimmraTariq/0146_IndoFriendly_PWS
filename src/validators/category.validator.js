'use strict';

const ALLOWED_GROUP_TYPES = ['GROCERY', 'CLOTHING', 'RESTAURANT'];

function bodyObj(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function validateCreateCategory(req) {
  const body = bodyObj(req);
  const errors = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 100) {
    errors.name = 'Name must be between 2 and 100 characters';
  }

  const groupType = typeof body.group_type === 'string' ? body.group_type.trim().toUpperCase() : '';
  if (!ALLOWED_GROUP_TYPES.includes(groupType)) {
    errors.group_type = `group_type must be one of: ${ALLOWED_GROUP_TYPES.join(', ')}`;
  }

  const description = typeof body.description === 'string' ? body.description.trim() : '';
  if (description.length < 3 || description.length > 255) {
    errors.description = 'Description must be between 3 and 255 characters';
  }

  return errors;
}

function validateUpdateCategory(req) {
  const body = bodyObj(req);
  const errors = {};

  if (body.name === undefined && body.group_type === undefined && body.description === undefined) {
    errors.body = 'At least one field (name, group_type, description) is required';
    return errors;
  }

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 100) {
      errors.name = 'Name must be between 2 and 100 characters';
    }
  }

  if (body.group_type !== undefined) {
    const groupType = typeof body.group_type === 'string' ? body.group_type.trim().toUpperCase() : '';
    if (!ALLOWED_GROUP_TYPES.includes(groupType)) {
      errors.group_type = `group_type must be one of: ${ALLOWED_GROUP_TYPES.join(', ')}`;
    }
  }

  if (body.description !== undefined) {
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    if (description.length < 3 || description.length > 255) {
      errors.description = 'Description must be between 3 and 255 characters';
    }
  }

  return errors;
}

module.exports = {
  ALLOWED_GROUP_TYPES,
  validateCreateCategory,
  validateUpdateCategory,
};
