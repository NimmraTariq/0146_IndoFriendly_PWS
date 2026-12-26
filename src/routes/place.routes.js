'use strict';

const express = require('express');
const placeController = require('../controllers/place.controller');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const { validateCreatePlace, validateUpdatePlace } = require('../validators/place.validator');

const router = express.Router();

router.use(authenticate);

/**
 * @openapi
 * /api/v1/places:
 *   get:
 *     tags: [Places]
 *     summary: List, search, and filter local guide places (with M:N tags)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: q, schema: { type: string } }
 *       - { in: query, name: category_id, schema: { type: integer } }
 *       - { in: query, name: price_level, schema: { type: string, enum: [BUDGET, MODERATE, PREMIUM] } }
 *       - { in: query, name: tag, schema: { type: string }, description: 'Tag slug filter' }
 *       - { in: query, name: page, schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, default: 50 } }
 *     responses:
 *       200: { description: Places retrieved }
 *   post:
 *     tags: [Places]
 *     summary: Create a place with optional M:N tag links (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PlaceInput' }
 *     responses:
 *       201: { description: Place created }
 *       403: { description: Forbidden }
 *       422: { description: Validation failed }
 */
router.get('/', (req, res, next) => placeController.list(req, res, next));
router.post('/', requireRole('ADMIN'), validate(validateCreatePlace), (req, res, next) =>
  placeController.create(req, res, next)
);

/**
 * @openapi
 * /api/v1/places/{id}:
 *   get:
 *     tags: [Places]
 *     summary: Get place detail by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Place retrieved }
 *       404: { description: Not found }
 *   patch:
 *     tags: [Places]
 *     summary: Update place and sync optional M:N tagIds (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Place updated }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 *       422: { description: Validation failed }
 *   delete:
 *     tags: [Places]
 *     summary: Permanently delete place (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Place deleted }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 */
router.get('/:id', (req, res, next) => placeController.show(req, res, next));
router.patch('/:id', requireRole('ADMIN'), validate(validateUpdatePlace), (req, res, next) =>
  placeController.update(req, res, next)
);
router.delete('/:id', requireRole('ADMIN'), (req, res, next) =>
  placeController.remove(req, res, next)
);

module.exports = router;
