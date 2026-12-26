'use strict';

const express = require('express');
const authController = require('../controllers/auth.controller');
const { authLimiter } = require('../middlewares/rateLimiter');
const validate = require('../middlewares/validate');
const {
  validateRegister,
  validateLogin,
  validateRefresh,
  validateLogout,
} = require('../validators/auth.validator');

const router = express.Router();

router.use(authLimiter);

router.post('/register', validate(validateRegister), (req, res, next) =>
  authController.register(req, res, next)
);

router.post('/login', validate(validateLogin), (req, res, next) =>
  authController.login(req, res, next)
);

router.post('/refresh', validate(validateRefresh), (req, res, next) =>
  authController.refresh(req, res, next)
);

router.post('/logout', validate(validateLogout), (req, res, next) =>
  authController.logout(req, res, next)
);

module.exports = router;
