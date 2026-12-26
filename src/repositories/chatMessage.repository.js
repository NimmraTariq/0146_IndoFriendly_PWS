'use strict';

const { models } = require('../database');

class ChatMessageRepository {
  async findRecentBySession(sessionId, limit = 10) {
    const rows = await models.ChatMessage.findAll({
      where: { session_id: sessionId },
      order: [['created_at', 'DESC']],
      limit,
    });
    return rows.reverse();
  }

  async create(payload) {
    return models.ChatMessage.create(payload);
  }
}

module.exports = new ChatMessageRepository();
