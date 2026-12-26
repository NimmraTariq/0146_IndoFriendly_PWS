'use strict';

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('./ApiError');

function signAccessToken({ id, role }, options = {}) {
  const secret = options.secret || env.jwt.secret;
  const expiresIn = options.expiresIn || env.jwt.accessTtl;
  const issuer = options.issuer || env.jwt.issuer;

  return jwt.sign({ sub: String(id), role }, secret, {
    algorithm: 'HS256',
    expiresIn,
    issuer,
  });
}

function verifyAccessToken(token, options = {}) {
  const secret = options.secret || env.jwt.secret;
  try {
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (!payload || !payload.sub || !payload.role) {
      throw new ApiError(401, 'Invalid token payload');
    }
    return payload;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token expired');
    }
    throw new ApiError(401, 'Invalid token');
  }
}

function generateRefreshToken() {
  return crypto.randomBytes(48).toString('base64url');
}

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashToken,
};
