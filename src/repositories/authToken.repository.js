'use strict';

const { Op } = require('sequelize');
const { sequelize, models } = require('../database');

class AuthTokenRepository {
  async create({ userId, tokenHash, expiresAt }, transaction = undefined) {
    return models.AuthToken.create(
      {
        user_id: userId,
        token_hash: tokenHash,
        expires_at: expiresAt,
        revoked_at: null,
      },
      transaction ? { transaction } : undefined
    );
  }

  async findByTokenHash(tokenHash) {
    return models.AuthToken.findOne({ where: { token_hash: tokenHash } });
  }

  async revokeByHash(tokenHash) {
    const [affected] = await models.AuthToken.update(
      { revoked_at: new Date() },
      {
        where: {
          token_hash: tokenHash,
          revoked_at: { [Op.is]: null },
        },
      }
    );
    return affected;
  }

  async rotateToken({ oldTokenId, userId, newTokenHash, newExpiresAt }) {
    return sequelize.transaction(async (transaction) => {
      await models.AuthToken.update(
        { revoked_at: new Date() },
        {
          where: { id: oldTokenId, revoked_at: { [Op.is]: null } },
          transaction,
        }
      );

      return this.create(
        {
          userId,
          tokenHash: newTokenHash,
          expiresAt: newExpiresAt,
        },
        transaction
      );
    });
  }
}

module.exports = new AuthTokenRepository();
