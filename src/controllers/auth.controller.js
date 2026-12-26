'use strict';

const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response');

class AuthController {
  async register(req, res, next) {
    try {
      const data = await authService.register(req.body);
      return sendSuccess(res, 201, 'Account created successfully', data);
    } catch (err) {
      return next(err);
    }
  }

  async login(req, res, next) {
    try {
      const data = await authService.login(req.body);
      return sendSuccess(res, 200, 'Login successful', data);
    } catch (err) {
      return next(err);
    }
  }

  async refresh(req, res, next) {
    try {
      const data = await authService.refresh(req.body);
      return sendSuccess(res, 200, 'Token refreshed', data);
    } catch (err) {
      return next(err);
    }
  }

  async logout(req, res, next) {
    try {
      await authService.logout(req.body);
      return sendSuccess(res, 200, 'Logged out', null);
    } catch (err) {
      return next(err);
    }
  }
}

module.exports = new AuthController();
