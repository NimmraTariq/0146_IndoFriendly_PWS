'use strict';

const { Op } = require('sequelize');
const { models } = require('../database');

class ChatSessionRepository {
  async findAllByUser(userId, { q, mode } = {}) {
    const where = { user_id: userId };
    if (mode) where.mode = mode;
    if (q) where.title = { [Op.iLike]: `%${q}%` };

    return models.ChatSession.findAll({
      where,
      order: [['updated_at', 'DESC']],
    });
  }

  async findByIdAndUser(id, userId, { includeMessages = false } = {}) {
    const options = { where: { id, user_id: userId } };
    if (includeMessages) {
      options.include = [
        {
          model: models.ChatMessage,
          as: 'messages',
          separate: true,
          order: [['created_at', 'ASC']],
        },
      ];
    }
    return models.ChatSession.findOne(options);
  }

  async create(payload) {
    return models.ChatSession.create(payload);
  }

  async updateByIdAndUser(id, userId, updates) {
    const session = await models.ChatSession.findOne({ where: { id, user_id: userId } });
    if (!session) return null;
    return session.update(updates);
  }

  async touchUpdatedAt(id) {
    return models.ChatSession.update({ updated_at: new Date() }, { where: { id } });
  }

  async deleteByIdAndUser(id, userId) {
    return models.ChatSession.destroy({ where: { id, user_id: userId } });
  }
}

module.exports = new ChatSessionRepository();
