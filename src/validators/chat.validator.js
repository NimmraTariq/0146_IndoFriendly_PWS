'use strict';

const ALLOWED_MODES = ['CASUAL_TRANSLATE', 'FORMAL_TRANSLATE', 'CULTURE_BUDDY'];

function bodyObj(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function validateCreateSession(req) {
  const body = bodyObj(req);
  const errors = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (title.length < 1 || title.length > 150) {
    errors.title = 'Title must be between 1 and 150 characters';
  }

  if (body.source_lang !== undefined) {
    const src = typeof body.source_lang === 'string' ? body.source_lang.trim() : '';
    if (src.length < 2 || src.length > 10) {
      errors.source_lang = 'source_lang must be between 2 and 10 characters';
    }
  }

  if (body.target_lang !== undefined) {
    const tgt = typeof body.target_lang === 'string' ? body.target_lang.trim() : '';
    if (tgt.length < 2 || tgt.length > 10) {
      errors.target_lang = 'target_lang must be between 2 and 10 characters';
    }
  }

  if (body.mode !== undefined) {
    const mode = typeof body.mode === 'string' ? body.mode.trim().toUpperCase() : '';
    if (!ALLOWED_MODES.includes(mode)) {
      errors.mode = `mode must be one of: ${ALLOWED_MODES.join(', ')}`;
    }
  }

  return errors;
}

function validateUpdateSession(req) {
  const body = bodyObj(req);
  const errors = {};

  if (
    body.title === undefined &&
    body.source_lang === undefined &&
    body.target_lang === undefined &&
    body.mode === undefined
  ) {
    errors.body = 'At least one field (title, source_lang, target_lang, mode) is required';
    return errors;
  }

  if (body.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (title.length < 1 || title.length > 150) {
      errors.title = 'Title must be between 1 and 150 characters';
    }
  }

  if (body.source_lang !== undefined) {
    const src = typeof body.source_lang === 'string' ? body.source_lang.trim() : '';
    if (src.length < 2 || src.length > 10) {
      errors.source_lang = 'source_lang must be between 2 and 10 characters';
    }
  }

  if (body.target_lang !== undefined) {
    const tgt = typeof body.target_lang === 'string' ? body.target_lang.trim() : '';
    if (tgt.length < 2 || tgt.length > 10) {
      errors.target_lang = 'target_lang must be between 2 and 10 characters';
    }
  }

  if (body.mode !== undefined) {
    const mode = typeof body.mode === 'string' ? body.mode.trim().toUpperCase() : '';
    if (!ALLOWED_MODES.includes(mode)) {
      errors.mode = `mode must be one of: ${ALLOWED_MODES.join(', ')}`;
    }
  }

  return errors;
}

function validateSendMessage(req) {
  const body = bodyObj(req);
  const errors = {};

  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (text.length < 1 || text.length > 1000) {
    errors.text = 'text must be between 1 and 1000 characters';
  }

  return errors;
}

module.exports = {
  ALLOWED_MODES,
  validateCreateSession,
  validateUpdateSession,
  validateSendMessage,
};
