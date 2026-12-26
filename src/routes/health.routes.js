'use strict';

const express = require('express');
const healthController = require('../controllers/health.controller');
const ApiError = require('../utils/ApiError');

const router = express.Router();

/**
 * @openapi
 * /api/v1/health:
 *   get:
 *     tags:
 *       - System
 *     summary: Check API and database connectivity status
 *     description: Public health endpoint returning server time, active environment, and PostgreSQL connectivity state.
 *     responses:
 *       200:
 *         description: API is running
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessEnvelope'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/HealthResponse'
 */
router
  .route('/')
  .get((req, res, next) => healthController.show(req, res, next))
  .all((req, res, next) => next(new ApiError(405, `Method ${req.method} not allowed on /api/v1/health`)));

module.exports = router;
