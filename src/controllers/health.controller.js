'use strict';

const healthService = require('../services/health.service');
const { sendSuccess } = require('../utils/response');

class HealthController {
  async show(req, res, next) {
    try {
      const data = await healthService.getStatus();
      return sendSuccess(res, 200, 'IndoFriendly API is running', data);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new HealthController();
