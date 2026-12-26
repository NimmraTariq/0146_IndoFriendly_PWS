'use strict';

const ApiError = require('../utils/ApiError');
const tagRepository = require('../repositories/tag.repository');

function slugify(input) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parsePositiveId(rawId) {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, 'Invalid Tag id');
  }
  return id;
}

class TagService {
  async list({ q } = {}) {
    const filters = {};
    if (typeof q === 'string' && q.trim()) filters.q = q.trim();
    return tagRepository.findAll(filters);
  }

  async getById(rawId) {
    const id = parsePositiveId(rawId);
    const tag = await tagRepository.findById(id);
    if (!tag) throw new ApiError(404, 'Tag not found');
    return tag;
  }

  async create({ name, slug }) {
    const cleanName = name.trim();
    const cleanSlug = slug && String(slug).trim() ? String(slug).trim().toLowerCase() : slugify(cleanName);
    const existing = await tagRepository.findBySlugOrName(cleanSlug, cleanName);
    if (existing) {
      throw new ApiError(409, 'Tag name or slug already exists');
    }
    return tagRepository.create({ name: cleanName, slug: cleanSlug });
  }

  async update(rawId, body) {
    const id = parsePositiveId(rawId);
    const current = await tagRepository.findById(id);
    if (!current) throw new ApiError(404, 'Tag not found');

    const updates = {};
    if (body.name !== undefined) updates.name = body.name.trim();
    if (body.slug !== undefined) updates.slug = body.slug.trim().toLowerCase();

    const dup = await tagRepository.findBySlugOrName(updates.slug || null, updates.name || null);
    if (dup && dup.id !== id) {
      throw new ApiError(409, 'Tag name or slug already exists');
    }
    return tagRepository.update(id, updates);
  }

  async remove(rawId) {
    const id = parsePositiveId(rawId);
    const current = await tagRepository.findById(id);
    if (!current) throw new ApiError(404, 'Tag not found');
    await tagRepository.deleteById(id);
    return null;
  }
}

module.exports = new TagService();
