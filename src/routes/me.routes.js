'use strict';

const express = require('express');
const meController = require('../controllers/me.controller');
const authenticate = require('../middlewares/auth');

const router = express.Router();

/**
 * @openapi
 * /api/v1/me:
 *   get:
 *     tags:
 *       - Auth
 *     summary: Get the authenticated user's profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated profile retrieved
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessEnvelope'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/UserProfile'
 *       401:
 *         description: Missing, malformed, invalid, or expired Bearer token
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorEnvelope'
 */
router.get('/', authenticate, (req, res, next) => meController.show(req, res, next));

module.exports = router;
