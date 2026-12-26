'use strict';

const aiService = require('../services/ai.service');
const { sendSuccess } = require('../utils/response');

class AiController {
  async ask(req, res, next) {
    try {
      const data = await aiService.ask(req.user.id, req.body);
      return sendSuccess(res, 201, 'AI answer generated and saved', data);
    } catch (err) {
      return next(err);
    }
  }

  async list(req, res, next) {
    try {
      const data = await aiService.listHistory(req.user.id, req.query);
      return sendSuccess(res, 200, 'AI history retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async show(req, res, next) {
    try {
      const data = await aiService.getHistoryItem(req.user.id, req.params.id);
      return sendSuccess(res, 200, 'AI history entry retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async updateNote(req, res, next) {
    try {
      const data = await aiService.updateNote(req.user.id, req.params.id, req.body);
      return sendSuccess(res, 200, 'Personal note updated', data);
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await aiService.deleteHistoryItem(req.user.id, req.params.id);
      return sendSuccess(res, 200, 'AI history entry deleted', null);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new AiController();
