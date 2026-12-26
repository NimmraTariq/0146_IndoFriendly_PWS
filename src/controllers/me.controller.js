'use strict';

const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

class MeController {
  async show(req, res, next) {
    try {
      const profile = await authService.getProfile(req.user.id);
      return sendSuccess(res, 200, 'Profile retrieved', profile);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new MeController();
