'use strict';

const bcrypt = require('bcryptjs');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { signAccessToken, generateRefreshToken, hashToken } = require('../utils/jwt');
const userRepository = require('../repositories/user.repository');
const authTokenRepository = require('../repositories/authToken.repository');

const BCRYPT_ROUNDS = 10;

function toSafeProfile(user) {
  const plain = typeof user.toJSON === 'function' ? user.toJSON() : user;
  return {
    id: plain.id,
    name: plain.name,
    email: plain.email,
    role: plain.role,
    home_country: plain.home_country ?? null,
    avatar_url: plain.avatar_url ?? null,
    created_at: plain.created_at,
    updated_at: plain.updated_at,
  };
}

function buildRefreshExpiry() {
  return new Date(Date.now() + env.jwt.refreshTtlSeconds * 1000);
}

class AuthService {
  toSafeProfile(user) {
    return toSafeProfile(user);
  }

  async register({ name, email, home_country, password }) {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedCountry = home_country.trim();

    const existing = await userRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ApiError(409, 'Email is already registered', {
        email: 'Email is already registered',
      });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const created = await userRepository.createStudent({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
      homeCountry: normalizedCountry,
    });

    return { user: toSafeProfile(created) };
  }

  async login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await userRepository.findByEmail(normalizedEmail);

    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const matches = await bcrypt.compare(password, user.password_hash);
    if (!matches) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const accessToken = signAccessToken({ id: user.id, role: user.role });
    const refreshToken = generateRefreshToken();
    const tokenHash = hashToken(refreshToken);

    await authTokenRepository.create({
      userId: user.id,
      tokenHash,
      expiresAt: buildRefreshExpiry(),
    });

    return {
      accessToken,
      refreshToken,
      role: user.role,
      profile: toSafeProfile(user),
    };
  }

  async refresh({ refreshToken }) {
    const tokenHash = hashToken(refreshToken.trim());
    const stored = await authTokenRepository.findByTokenHash(tokenHash);

    if (!stored || stored.revoked_at !== null || new Date(stored.expires_at) <= new Date()) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    const user = await userRepository.findById(stored.user_id);
    if (!user) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashToken(newRefreshToken);

    await authTokenRepository.rotateToken({
      oldTokenId: stored.id,
      userId: user.id,
      newTokenHash,
      newExpiresAt: buildRefreshExpiry(),
    });

    const accessToken = signAccessToken({ id: user.id, role: user.role });
    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout({ refreshToken }) {
    const tokenHash = hashToken(refreshToken.trim());
    await authTokenRepository.revokeByHash(tokenHash);
    return null;
  }

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }
    return toSafeProfile(user);
  }
}

module.exports = new AuthService();
