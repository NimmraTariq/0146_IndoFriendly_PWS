'use strict';

const tagService = require('../services/tag.service');
const { sendSuccess } = require('../utils/response');

class TagController {
  async list(req, res, next) {
    try {
      const data = await tagService.list(req.query);
      return sendSuccess(res, 200, 'Tags retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async show(req, res, next) {
    try {
      const data = await tagService.getById(req.params.id);
      return sendSuccess(res, 200, 'Tag retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const data = await tagService.create(req.body);
      return sendSuccess(res, 201, 'Tag created', data);
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await tagService.update(req.params.id, req.body);
      return sendSuccess(res, 200, 'Tag updated', data);
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await tagService.remove(req.params.id);
      return sendSuccess(res, 200, 'Tag deleted', null);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new TagController();
