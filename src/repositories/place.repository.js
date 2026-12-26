'use strict';

const { Op } = require('sequelize');
const { sequelize, models } = require('../database');

class PlaceRepository {
  async findAll({ q, categoryId, priceLevel, tag, page = 1, limit = 50 } = {}) {
    const where = {};

    if (q) {
      const pattern = `%${q}%`;
      where[Op.or] = [
        { name: { [Op.iLike]: pattern } },
        { description: { [Op.iLike]: pattern } },
        { address: { [Op.iLike]: pattern } },
        { area: { [Op.iLike]: pattern } },
        { country_or_cuisine: { [Op.iLike]: pattern } },
        { taste_tag: { [Op.iLike]: pattern } },
      ];
    }

    if (categoryId) where.category_id = categoryId;
    if (priceLevel) where.price_level = priceLevel;

    const tagInclude = {
      model: models.Tag,
      as: 'tags',
      attributes: ['id', 'name', 'slug'],
      through: { attributes: [] },
      required: Boolean(tag),
    };
    if (tag) {
      tagInclude.where = { slug: tag };
    }

    const offset = (page - 1) * limit;
    const { rows, count } = await models.Place.findAndCountAll({
      where,
      include: [
        {
          model: models.Category,
          as: 'category',
          attributes: ['id', 'name', 'group_type'],
        },
        tagInclude,
      ],
      distinct: true,
      order: [['name', 'ASC']],
      limit,
      offset,
    });

    return { items: rows, total: count, page, limit };
  }

  async findById(id) {
    return models.Place.findByPk(id, {
      include: [
        {
          model: models.Category,
          as: 'category',
          attributes: ['id', 'name', 'group_type', 'description'],
        },
        {
          model: models.Tag,
          as: 'tags',
          attributes: ['id', 'name', 'slug'],
          through: { attributes: [] },
        },
      ],
    });
  }

  async create(payload, tagIds = []) {
    return sequelize.transaction(async (transaction) => {
      const created = await models.Place.create(payload, { transaction });
      if (Array.isArray(tagIds) && tagIds.length > 0) {
        await created.setTags(tagIds, { transaction });
      }
      return this.findById(created.id);
    });
  }

  async update(id, payload, tagIds = undefined) {
    return sequelize.transaction(async (transaction) => {
      const place = await models.Place.findByPk(id, { transaction });
      if (!place) return null;
      if (Object.keys(payload).length > 0) {
        await place.update(payload, { transaction });
      }
      if (Array.isArray(tagIds)) {
        await place.setTags(tagIds, { transaction });
      }
      return this.findById(id);
    });
  }

  async deleteById(id) {
    return models.Place.destroy({ where: { id } });
  }
}

module.exports = new PlaceRepository();
