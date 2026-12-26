'use strict';

const chatService = require('../services/chat.service');
const { sendSuccess } = require('../utils/response');

class ChatController {
  async list(req, res, next) {
    try {
      const data = await chatService.listSessions(req.user.id, req.query);
      return sendSuccess(res, 200, 'Chat sessions retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async create(req, res, next) {
    try {
      const data = await chatService.createSession(req.user.id, req.body);
      return sendSuccess(res, 201, 'Chat session created', data);
    } catch (err) {
      return next(err);
    }
  }

  async show(req, res, next) {
    try {
      const data = await chatService.getSession(req.user.id, req.params.id);
      return sendSuccess(res, 200, 'Chat session retrieved', data);
    } catch (err) {
      return next(err);
    }
  }

  async update(req, res, next) {
    try {
      const data = await chatService.updateSession(req.user.id, req.params.id, req.body);
      return sendSuccess(res, 200, 'Chat session updated', data);
    } catch (err) {
      return next(err);
    }
  }

  async remove(req, res, next) {
    try {
      await chatService.deleteSession(req.user.id, req.params.id);
      return sendSuccess(res, 200, 'Chat session deleted', null);
    } catch (err) {
      return next(err);
    }
  }

  async sendMessage(req, res, next) {
    try {
      const data = await chatService.sendMessage(req.user.id, req.params.id, req.body);
      return sendSuccess(res, 201, 'Message translated', data);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new ChatController();
