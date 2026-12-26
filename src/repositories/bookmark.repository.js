'use strict';

const { Op } = require('sequelize');
const { models } = require('../database');

class BookmarkRepository {
  async findAllByUser(userId, { q, categoryId } = {}) {
    const placeWhere = {};
    if (categoryId) placeWhere.category_id = categoryId;
    if (q) {
      placeWhere[Op.or] = [
        { name: { [Op.iLike]: `%${q}%` } },
        { area: { [Op.iLike]: `%${q}%` } },
        { description: { [Op.iLike]: `%${q}%` } },
      ];
    }

    return models.Bookmark.findAll({
      where: { user_id: userId },
      include: [
        {
          model: models.Place,
          as: 'place',
          where: Object.keys(placeWhere).length > 0 ? placeWhere : undefined,
          required: true,
          include: [
            {
              model: models.Category,
              as: 'category',
              attributes: ['id', 'name', 'group_type'],
            },
          ],
        },
      ],
      order: [['created_at', 'DESC']],
    });
  }

  async findByIdAndUser(id, userId) {
    return models.Bookmark.findOne({
      where: { id, user_id: userId },
      include: [{ model: models.Place, as: 'place' }],
    });
  }

  async findByUserAndPlace(userId, placeId) {
    return models.Bookmark.findOne({
      where: { user_id: userId, place_id: placeId },
    });
  }

  async create({ userId, placeId, note }) {
    const created = await models.Bookmark.create({
      user_id: userId,
      place_id: placeId,
      note: note ?? null,
    });
    return this.findByIdAndUser(created.id, userId);
  }

  async updateNote(id, userId, note) {
    const bookmark = await models.Bookmark.findOne({ where: { id, user_id: userId } });
    if (!bookmark) return null;
    await bookmark.update({ note });
    return this.findByIdAndUser(id, userId);
  }

  async deleteByIdAndUser(id, userId) {
    return models.Bookmark.destroy({ where: { id, user_id: userId } });
  }
}

module.exports = new BookmarkRepository();
