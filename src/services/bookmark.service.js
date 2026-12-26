'use strict';

const ApiError = require('../utils/ApiError');
const bookmarkRepository = require('../repositories/bookmark.repository');
const placeRepository = require('../repositories/place.repository');

function parsePositiveId(rawId, label = 'Bookmark') {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
  return id;
}

class BookmarkService {
  async list(userId, query = {}) {
    const filters = {};
    if (typeof query.q === 'string' && query.q.trim()) filters.q = query.q.trim();
    if (query.category_id !== undefined && query.category_id !== '') {
      filters.categoryId = parsePositiveId(query.category_id, 'category_id');
    }
    return bookmarkRepository.findAllByUser(userId, filters);
  }

  async getById(userId, rawId) {
    const id = parsePositiveId(rawId);
    const bookmark = await bookmarkRepository.findByIdAndUser(id, userId);
    if (!bookmark) throw new ApiError(404, 'Bookmark not found');
    return bookmark;
  }

  async create(userId, { place_id, note }) {
    const placeId = Number(place_id);
    const place = await placeRepository.findById(placeId);
    if (!place) throw new ApiError(404, 'Place not found');

    const existing = await bookmarkRepository.findByUserAndPlace(userId, placeId);
    if (existing) throw new ApiError(409, 'Place is already bookmarked');

    return bookmarkRepository.create({
      userId,
      placeId,
      note: note === undefined || note === null ? null : note.trim() || null,
    });
  }

  async updateNote(userId, rawId, { note }) {
    const id = parsePositiveId(rawId);
    const cleanNote = note === null ? null : note.trim() || null;
    const updated = await bookmarkRepository.updateNote(id, userId, cleanNote);
    if (!updated) throw new ApiError(404, 'Bookmark not found');
    return updated;
  }

  async remove(userId, rawId) {
    const id = parsePositiveId(rawId);
    const deleted = await bookmarkRepository.deleteByIdAndUser(id, userId);
    if (!deleted) throw new ApiError(404, 'Bookmark not found');
    return null;
  }
}

module.exports = new BookmarkService();
