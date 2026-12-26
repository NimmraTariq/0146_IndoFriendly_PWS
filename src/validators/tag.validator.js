'use strict';

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function bodyObj(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function validateCreateTag(req) {
  const body = bodyObj(req);
  const errors = {};

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 60) {
    errors.name = 'Name must be between 2 and 60 characters';
  }

  if (body.slug !== undefined && body.slug !== null && String(body.slug).trim() !== '') {
    const slug = String(body.slug).trim().toLowerCase();
    if (slug.length > 60 || !SLUG_REGEX.test(slug)) {
      errors.slug = 'Slug must be lowercase letters, numbers, and hyphens only (max 60 chars)';
    }
  }

  return errors;
}

function validateUpdateTag(req) {
  const body = bodyObj(req);
  const errors = {};

  if (body.name === undefined && body.slug === undefined) {
    errors.body = 'At least one field (name, slug) is required';
    return errors;
  }

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 60) {
      errors.name = 'Name must be between 2 and 60 characters';
    }
  }

  if (body.slug !== undefined) {
    const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
    if (!slug || slug.length > 60 || !SLUG_REGEX.test(slug)) {
      errors.slug = 'Slug must be lowercase letters, numbers, and hyphens only (max 60 chars)';
    }
  }

  return errors;
}

module.exports = {
  validateCreateTag,
  validateUpdateTag,
};
