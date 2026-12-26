'use strict';

const { Op } = require('sequelize');
const { models } = require('../database');

class AiExplanationRepository {
  async create({ userId, topic, question, answer }) {
    return models.AiExplanation.create({
      user_id: userId,
      topic,
      question,
      answer,
      personal_note: null,
    });
  }

  async findAllByUser(userId, { q, topic } = {}) {
    const where = { user_id: userId };
    if (topic) where.topic = topic;
    if (q) {
      const pattern = `%${q}%`;
      where[Op.or] = [
        { question: { [Op.iLike]: pattern } },
        { answer: { [Op.iLike]: pattern } },
        { personal_note: { [Op.iLike]: pattern } },
      ];
    }
    return models.AiExplanation.findAll({
      where,
      order: [['created_at', 'DESC']],
    });
  }

  async findByIdAndUser(id, userId) {
    return models.AiExplanation.findOne({ where: { id, user_id: userId } });
  }

  async updateNote(id, userId, personalNote) {
    const entry = await models.AiExplanation.findOne({ where: { id, user_id: userId } });
    if (!entry) return null;
    return entry.update({ personal_note: personalNote });
  }

  async deleteByIdAndUser(id, userId) {
    return models.AiExplanation.destroy({ where: { id, user_id: userId } });
  }
}

module.exports = new AiExplanationRepository();
