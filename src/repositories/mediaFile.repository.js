'use strict';

const { Op } = require('sequelize');
const { models } = require('../database');

class MediaFileRepository {
  async findAll({ q, placeId } = {}) {
    const where = {};
    if (placeId) where.place_id = placeId;
    if (q) {
      const pattern = `%${q}%`;
      where[Op.or] = [
        { original_name: { [Op.iLike]: pattern } },
        { caption: { [Op.iLike]: pattern } },
      ];
    }
    return models.MediaFile.findAll({
      where,
      order: [['created_at', 'DESC']],
    });
  }

  async findById(id) {
    return models.MediaFile.findByPk(id);
  }

  async create(payload) {
    return models.MediaFile.create(payload);
  }

  async update(id, updates) {
    const file = await models.MediaFile.findByPk(id);
    if (!file) return null;
    return file.update(updates);
  }

  async deleteById(id) {
    return models.MediaFile.destroy({ where: { id } });
  }
}

module.exports = new MediaFileRepository();
