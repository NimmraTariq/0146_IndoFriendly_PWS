'use strict';

const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { sendError } = require('../utils/response');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return sendError(res, err.status, err.message, err.errors);
  }

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, 400, 'Request body must be valid JSON');
  }

  // Sequelize validation / unique / foreign key errors
  if (err && err.name === 'SequelizeValidationError') {
    const errors = {};
    for (const item of err.errors || []) {
      errors[item.path] = item.message;
    }
    return sendError(res, 422, 'Validation failed', errors);
  }

  if (err && err.name === 'SequelizeUniqueConstraintError') {
    const errors = {};
    for (const item of err.errors || []) {
      errors[item.path] = `${item.path} already exists`;
    }
    return sendError(res, 409, 'Resource already exists', errors);
  }

  if (err && err.name === 'SequelizeForeignKeyConstraintError') {
    return sendError(res, 409, 'Operation violates a database reference constraint');
  }

  if (!env.isProduction && process.env.NODE_ENV !== 'test') {
    // eslint-disable-next-line no-console
    console.error('[IndoFriendly]', err);
  }

  const isProd = process.env.NODE_ENV === 'production';
  const message = isProd ? 'Internal server error' : err?.message || 'Internal server error';
  return sendError(res, 500, message);
}

module.exports = errorHandler;
