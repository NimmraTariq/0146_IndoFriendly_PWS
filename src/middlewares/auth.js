'use strict';

const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/jwt');

function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const match = header.match(/^Bearer\s+(\S+)$/i);
    if (!match) {
      throw new ApiError(401, 'Missing or malformed Authorization header');
    }

    const claims = verifyAccessToken(match[1]);
    req.user = {
      id: Number.parseInt(claims.sub, 10),
      role: String(claims.role),
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = authenticate;
