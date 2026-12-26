'use strict';

const express = require('express');
const meController = require('../controllers/me.controller');
const authenticate = require('../middlewares/auth');

const router = express.Router();

router.get('/', authenticate, (req, res, next) => meController.show(req, res, next));

module.exports = router;
