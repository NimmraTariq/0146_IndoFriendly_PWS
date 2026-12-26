'use strict';

const ApiError = require('../utils/ApiError');
const categoryRepository = require('../repositories/category.repository');

function parsePositiveId(rawId, label = 'Category') {
  const id = Number.parseInt(rawId, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(400, `Invalid ${label} id`);
  }
  return id;
}

class CategoryService {
  async list({ q, group_type } = {}) {
    const filters = {};
    if (typeof q === 'string' && q.trim()) filters.q = q.trim();
    if (typeof group_type === 'string' && group_type.trim()) {
      filters.groupType = group_type.trim().toUpperCase();
    }
    return categoryRepository.findAll(filters);
  }

  async getById(rawId) {
    const id = parsePositiveId(rawId);
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new ApiError(404, 'Category not found');
    }
    return category;
  }

  async create({ name, group_type, description }) {
    const cleanName = name.trim();
    const existing = await categoryRepository.findByName(cleanName);
    if (existing) {
      throw new ApiError(409, 'Category name already exists', { name: 'Category name already exists' });
    }
    return categoryRepository.create({
      name: cleanName,
      group_type: group_type.trim().toUpperCase(),
      description: description.trim(),
    });
  }

  async update(rawId, body) {
    const id = parsePositiveId(rawId);
    const current = await categoryRepository.findById(id);
    if (!current) {
      throw new ApiError(404, 'Category not found');
    }

    const updates = {};
    if (body.name !== undefined) {
      const cleanName = body.name.trim();
      const dup = await categoryRepository.findByName(cleanName);
      if (dup && dup.id !== id) {
        throw new ApiError(409, 'Category name already exists', { name: 'Category name already exists' });
      }
      updates.name = cleanName;
    }
    if (body.group_type !== undefined) {
      updates.group_type = body.group_type.trim().toUpperCase();
    }
    if (body.description !== undefined) {
      updates.description = body.description.trim();
    }

    return categoryRepository.update(id, updates);
  }

  async remove(rawId) {
    const id = parsePositiveId(rawId);
    const current = await categoryRepository.findById(id);
    if (!current) {
      throw new ApiError(404, 'Category not found');
    }
    try {
      await categoryRepository.deleteById(id);
    } catch (err) {
      if (err && err.name === 'SequelizeForeignKeyConstraintError') {
        throw new ApiError(409, 'Cannot delete category because places still reference it');
      }
      throw err;
    }
    return null;
  }
}

module.exports = new CategoryService();
