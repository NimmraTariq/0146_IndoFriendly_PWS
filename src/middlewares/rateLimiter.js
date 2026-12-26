'use strict';

const rateLimit = require('express-rate-limit');
const env = require('../config/env');

function buildLimiter(windowMs, max, message) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
        data: null,
        errors: null,
      });
    },
  });
}

const apiLimiter = buildLimiter(
  env.rateLimit.windowMs,
  env.rateLimit.max,
  'Too many requests. Please try again later.'
);

const authLimiter = buildLimiter(
  env.rateLimit.authWindowMs,
  env.rateLimit.authMax,
  'Too many authentication attempts. Please try again later.'
);

module.exports = {
  apiLimiter,
  authLimiter,
};
