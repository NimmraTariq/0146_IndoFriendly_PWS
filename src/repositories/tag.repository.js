'use strict';

const { Op } = require('sequelize');
const { models } = require('../database');

class TagRepository {
  async findAll({ q } = {}) {
    const where = {};
    if (q) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { slug: { [Op.iLike]: `%${q}%` } },
      ];
    }
    return models.Tag.findAll({ where, order: [['name', 'ASC']] });
  }

  async findById(id) {
    return models.Tag.findByPk(id);
  }

  async findByIds(ids) {
    return models.Tag.findAll({ where: { id: { [Op.in]: ids } } });
  }

  async findBySlugOrName(slug, name) {
    const or = [];
    if (slug) or.push({ slug });
    if (name) or.push({ name });
    if (or.length === 0) return null;
    return models.Tag.findOne({ where: { [Op.or]: or } });
  }

  async create(payload) {
    return models.Tag.create(payload);
  }

  async update(id, payload) {
    const tag = await models.Tag.findByPk(id);
    if (!tag) return null;
    return tag.update(payload);
  }

  async deleteById(id) {
    return models.Tag.destroy({ where: { id } });
  }
}

module.exports = new TagRepository();
