'use strict';

const express = require('express');
const tagController = require('../controllers/tag.controller');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const { validateCreateTag, validateUpdateTag } = require('../validators/tag.validator');

const router = express.Router();

router.use(authenticate);

/**
 * @openapi
 * /api/v1/tags:
 *   get:
 *     tags: [Categories & Tags]
 *     summary: List and search tags (M:N taxonomy for places)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *     responses:
 *       200: { description: Tags retrieved }
 *   post:
 *     tags: [Categories & Tags]
 *     summary: Create a tag (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Tag created }
 *       403: { description: Forbidden }
 *       409: { description: Duplicate tag }
 *       422: { description: Validation failed }
 */
router.get('/', (req, res, next) => tagController.list(req, res, next));
router.post('/', requireRole('ADMIN'), validate(validateCreateTag), (req, res, next) =>
  tagController.create(req, res, next)
);

/**
 * @openapi
 * /api/v1/tags/{id}:
 *   get:
 *     tags: [Categories & Tags]
 *     summary: Get tag by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Tag retrieved }
 *       404: { description: Not found }
 *   patch:
 *     tags: [Categories & Tags]
 *     summary: Update tag (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Tag updated }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 *   delete:
 *     tags: [Categories & Tags]
 *     summary: Delete tag (ADMIN only, cascades place_tags)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Tag deleted }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 */
router.get('/:id', (req, res, next) => tagController.show(req, res, next));
router.patch('/:id', requireRole('ADMIN'), validate(validateUpdateTag), (req, res, next) =>
  tagController.update(req, res, next)
);
router.delete('/:id', requireRole('ADMIN'), (req, res, next) =>
  tagController.remove(req, res, next)
);

module.exports = router;
