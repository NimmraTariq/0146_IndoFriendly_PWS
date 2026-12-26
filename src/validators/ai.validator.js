'use strict';

const ALLOWED_TOPICS = ['TRANSLATION', 'CULTURE'];

function bodyObj(req) {
  return req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
}

function validateAsk(req) {
  const body = bodyObj(req);
  const errors = {};

  if (body.topic !== undefined && body.topic !== null && String(body.topic).trim() !== '') {
    const topic = String(body.topic).trim().toUpperCase();
    if (!ALLOWED_TOPICS.includes(topic)) {
      errors.topic = `topic must be one of: ${ALLOWED_TOPICS.join(', ')}`;
    }
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (question.length < 1 || question.length > 500) {
    errors.question = 'Question must be between 1 and 500 characters';
  }

  return errors;
}

function validateUpdateNote(req) {
  const body = bodyObj(req);
  const errors = {};

  if (body.personal_note === undefined) {
    errors.personal_note = 'personal_note is required';
    return errors;
  }

  if (body.personal_note !== null && (typeof body.personal_note !== 'string' || body.personal_note.length > 500)) {
    errors.personal_note = 'personal_note must be a string up to 500 characters';
  }

  return errors;
}

module.exports = {
  ALLOWED_TOPICS,
  validateAsk,
  validateUpdateNote,
};
