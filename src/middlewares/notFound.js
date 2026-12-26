'use strict';

const ApiError = require('../utils/ApiError');

function notFound(req, res, next) {
  return next(new ApiError(404, `Endpoint not found: ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
