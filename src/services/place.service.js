'use strict';

const ApiError = require('../utils/ApiError');
const placeRepository = require('../repositories/place.repository');
const categoryRepository = require('../repositories/category.repository');
const tagRepository = require('../repositories/tag.repository');

function parsePositiveId(rawId, label = 'Place') {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
  return id;
}

class PlaceService {
  async list(query = {}) {
    const filters = {};
    if (typeof query.q === 'string' && query.q.trim()) filters.q = query.q.trim();
    if (query.category_id !== undefined && query.category_id !== '') {
      filters.categoryId = parsePositiveId(query.category_id, 'category_id');
    }
    if (typeof query.price_level === 'string' && query.price_level.trim()) {
      filters.priceLevel = query.price_level.trim().toUpperCase();
    }
    if (typeof query.tag === 'string' && query.tag.trim()) {
      filters.tag = query.tag.trim().toLowerCase();
    }
    const page = Number.parseInt(query.page, 10);
    const limit = Number.parseInt(query.limit, 10);
    filters.page = Number.isInteger(page) && page > 0 ? page : 1;
    filters.limit = Number.isInteger(limit) && limit > 0 && limit <= 100 ? limit : 50;

    return placeRepository.findAll(filters);
  }

  async getById(rawId) {
    const id = parsePositiveId(rawId);
    const place = await placeRepository.findById(id);
    if (!place) throw new ApiError(404, 'Place not found');
    return place;
  }

  async _verifyCategory(categoryId) {
    const category = await categoryRepository.findById(categoryId);
    if (!category) {
      throw new ApiError(422, 'Validation failed', { category_id: 'Category does not exist' });
    }
  }

  async _verifyTags(tagIds) {
    if (!Array.isArray(tagIds) || tagIds.length === 0) return [];
    const uniqueIds = [...new Set(tagIds.map((id) => Number(id)))];
    const found = await tagRepository.findByIds(uniqueIds);
    if (found.length !== uniqueIds.length) {
      throw new ApiError(422, 'Validation failed', { tagIds: 'One or more tags do not exist' });
    }
    return uniqueIds;
  }

  async create(adminId, body) {
    await this._verifyCategory(Number(body.category_id));
    const uniqueTagIds = await this._verifyTags(body.tagIds);

    const payload = {
      category_id: Number(body.category_id),
      created_by: adminId,
      name: body.name.trim(),
      address: body.address.trim(),
      area: body.area.trim(),
      description: body.description.trim(),
      price_level: body.price_level.trim().toUpperCase(),
      country_or_cuisine: body.country_or_cuisine ? body.country_or_cuisine.trim() : null,
      taste_tag: body.taste_tag ? body.taste_tag.trim() : null,
      opening_hours: body.opening_hours ? body.opening_hours.trim() : null,
      contact_info: body.contact_info ? body.contact_info.trim() : null,
    };

    return placeRepository.create(payload, uniqueTagIds);
  }

  async update(rawId, body) {
    const id = parsePositiveId(rawId);
    const existing = await placeRepository.findById(id);
    if (!existing) throw new ApiError(404, 'Place not found');

    const payload = {};
    if (body.category_id !== undefined) {
      await this._verifyCategory(Number(body.category_id));
      payload.category_id = Number(body.category_id);
    }
    if (body.name !== undefined) payload.name = body.name.trim();
    if (body.address !== undefined) payload.address = body.address.trim();
    if (body.area !== undefined) payload.area = body.area.trim();
    if (body.description !== undefined) payload.description = body.description.trim();
    if (body.price_level !== undefined) payload.price_level = body.price_level.trim().toUpperCase();

    for (const opt of ['country_or_cuisine', 'taste_tag', 'opening_hours', 'contact_info']) {
      if (body[opt] !== undefined) {
        payload[opt] = body[opt] === null ? null : body[opt].trim() || null;
      }
    }

    let tagIds;
    if (body.tagIds !== undefined) {
      tagIds = await this._verifyTags(body.tagIds);
    }

    return placeRepository.update(id, payload, tagIds);
  }

  async remove(rawId) {
    const id = parsePositiveId(rawId);
    const existing = await placeRepository.findById(id);
    if (!existing) throw new ApiError(404, 'Place not found');
    await placeRepository.deleteById(id);
    return null;
  }
}

module.exports = new PlaceService();
