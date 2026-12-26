'use strict';

const mediaService = require('../services/media.service');
const { sendSuccess } = require('../utils/response');

class MediaController {
  async list(req, res, next) {
    try {
      const data = await mediaService.list(req.query);
      return sendSuccess(res, 200, 'Media files retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async show(req, res, next) {
    try {
      const data = await mediaService.getById(req.params.id);
      return sendSuccess(res, 200, 'Media file retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async upload(req, res, next) {
    try {
      const data = await mediaService.upload(req.user.id, req.file, req.body);
      return sendSuccess(res, 201, 'Media uploaded', data);
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await mediaService.update(req.params.id, req.body);
      return sendSuccess(res, 200, 'Media updated', data);
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await mediaService.remove(req.params.id);
      return sendSuccess(res, 200, 'Media deleted', null);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new MediaController();
