'use strict';

const { Op, fn, col } = require('sequelize');
const { models } = require('../database');

class CategoryRepository {
  async findAll({ q, groupType } = {}) {
    const where = {};
    if (q) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
      ];
    }
    if (groupType) {
      where.group_type = groupType;
    }

    const rows = await models.Category.findAll({
      where,
      attributes: {
        include: [[fn('COUNT', col('places.id')), 'place_count']],
      },
      include: [
        {
          model: models.Place,
          as: 'places',
          attributes: [],
          required: false,
        },
      ],
      group: ['Category.id'],
      order: [['name', 'ASC']],
    });

    return rows.map((row) => {
      const plain = row.toJSON();
      plain.place_count = Number.parseInt(plain.place_count, 10) || 0;
      return plain;
    });
  }

  async findById(id) {
    return models.Category.findByPk(id);
  }

  async findByName(name) {
    return models.Category.findOne({ where: { name } });
  }

  async create(payload) {
    return models.Category.create(payload);
  }

  async update(id, payload) {
    const category = await models.Category.findByPk(id);
    if (!category) return null;
    return category.update(payload);
  }

  async deleteById(id) {
    return models.Category.destroy({ where: { id } });
  }
}

module.exports = new CategoryRepository();
