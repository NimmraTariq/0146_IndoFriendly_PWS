'use strict';

const placeService = require('../services/place.service');
const { sendSuccess } = require('../utils/response');

class PlaceController {
  async list(req, res, next) {
    try {
      const data = await placeService.list(req.query);
      return sendSuccess(res, 200, 'Places retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async show(req, res, next) {
    try {
      const data = await placeService.getById(req.params.id);
      return sendSuccess(res, 200, 'Place retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const data = await placeService.create(req.user.id, req.body);
      return sendSuccess(res, 201, 'Place created', data);
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await placeService.update(req.params.id, req.body);
      return sendSuccess(res, 200, 'Place updated', data);
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await placeService.remove(req.params.id);
      return sendSuccess(res, 200, 'Place deleted', null);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new PlaceController();
