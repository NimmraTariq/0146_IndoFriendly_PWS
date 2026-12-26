'use strict';

const categoryService = require('../services/category.service');
const { sendSuccess } = require('../utils/response');

class CategoryController {
  async list(req, res, next) {
    try {
      const data = await categoryService.list(req.query);
      return sendSuccess(res, 200, 'Categories retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async show(req, res, next) {
    try {
      const data = await categoryService.getById(req.params.id);
      return sendSuccess(res, 200, 'Category retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const data = await categoryService.create(req.body);
      return sendSuccess(res, 201, 'Category created', data);
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await categoryService.update(req.params.id, req.body);
      return sendSuccess(res, 200, 'Category updated', data);
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await categoryService.remove(req.params.id);
      return sendSuccess(res, 200, 'Category deleted', null);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new CategoryController();
