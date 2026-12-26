'use strict';

const ApiError = require('../utils/ApiError');
const storageService = require('./storage.service');
const mediaFileRepository = require('../repositories/mediaFile.repository');
const placeRepository = require('../repositories/place.repository');

function parsePositiveId(rawId, label = 'Media') {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
  return id;
}

class MediaService {
  async list(query = {}) {
    const filters = {};
    if (typeof query.q === 'string' && query.q.trim()) filters.q = query.q.trim();
    if (query.place_id !== undefined && query.place_id !== '') {
      filters.placeId = parsePositiveId(query.place_id, 'place_id');
    }
    return mediaFileRepository.findAll(filters);
  }

  async getById(rawId) {
    const id = parsePositiveId(rawId);
    const media = await mediaFileRepository.findById(id);
    if (!media) throw new ApiError(404, 'Media file not found');
    return media;
  }

  async upload(adminId, file, body = {}) {
    let placeId = null;
    if (body.place_id !== undefined && body.place_id !== null && String(body.place_id).trim() !== '') {
      placeId = Number(body.place_id);
      const place = await placeRepository.findById(placeId);
      if (!place) {
        throw new ApiError(404, 'Place not found');
      }
    }

    const stored = await storageService.save({
      buffer: file.buffer,
      mimeType: file.mimetype,
    });

    return mediaFileRepository.create({
      uploaded_by: adminId,
      place_id: placeId,
      original_name: file.originalname,
      stored_name: stored.stored_name,
      mime_type: file.mimetype,
      size_bytes: file.size,
      storage_path: stored.storage_path,
      public_url: stored.public_url,
      caption: body.caption ? String(body.caption).trim() || null : null,
    });
  }

  async update(rawId, body = {}) {
    const id = parsePositiveId(rawId);
    const current = await mediaFileRepository.findById(id);
    if (!current) throw new ApiError(404, 'Media file not found');

    const updates = {};
    if (body.place_id !== undefined) {
      if (body.place_id === null) {
        updates.place_id = null;
      } else {
        const placeId = Number(body.place_id);
        const place = await placeRepository.findById(placeId);
        if (!place) throw new ApiError(404, 'Place not found');
        updates.place_id = placeId;
      }
    }
    if (body.caption !== undefined) {
      updates.caption = body.caption === null ? null : String(body.caption).trim() || null;
    }

    return mediaFileRepository.update(id, updates);
  }

  async remove(rawId) {
    const id = parsePositiveId(rawId);
    const current = await mediaFileRepository.findById(id);
    if (!current) throw new ApiError(404, 'Media file not found');

    await mediaFileRepository.deleteById(id);
    await storageService.remove({
      storagePath: current.storage_path,
      storedName: current.stored_name,
    });
    return null;
  }
}

module.exports = new MediaService();
