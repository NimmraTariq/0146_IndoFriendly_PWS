'use strict';

const express = require('express');
const categoryController = require('../controllers/category.controller');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const {
  validateCreateCategory,
  validateUpdateCategory,
} = require('../validators/category.validator');

const router = express.Router();

router.use(authenticate);

/**
 * @openapi
 * /api/v1/categories:
 *   get:
 *     tags: [Categories & Tags]
 *     summary: List and search categories with dynamic place_count
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *       - in: query
 *         name: group_type
 *         schema: { type: string, enum: [GROCERY, CLOTHING, RESTAURANT] }
 *     responses:
 *       200: { description: Categories retrieved }
 *       401: { description: Unauthorized }
 *   post:
 *     tags: [Categories & Tags]
 *     summary: Create a category (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CategoryInput' }
 *     responses:
 *       201: { description: Category created }
 *       403: { description: Forbidden }
 *       409: { description: Duplicate category name }
 *       422: { description: Validation failed }
 */
router.get('/', (req, res, next) => categoryController.list(req, res, next));
router.post('/', requireRole('ADMIN'), validate(validateCreateCategory), (req, res, next) =>
  categoryController.create(req, res, next)
);

/**
 * @openapi
 * /api/v1/categories/{id}:
 *   get:
 *     tags: [Categories & Tags]
 *     summary: Get category by ID
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Category retrieved }
 *       404: { description: Not found }
 *   patch:
 *     tags: [Categories & Tags]
 *     summary: Update category (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Category updated }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 *       409: { description: Duplicate name }
 *   delete:
 *     tags: [Categories & Tags]
 *     summary: Delete category (ADMIN only, RESTRICT if places exist)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Category deleted }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 *       409: { description: Category referenced by places }
 */
router.get('/:id', (req, res, next) => categoryController.show(req, res, next));
router.patch('/:id', requireRole('ADMIN'), validate(validateUpdateCategory), (req, res, next) =>
  categoryController.update(req, res, next)
);
router.delete('/:id', requireRole('ADMIN'), (req, res, next) =>
  categoryController.remove(req, res, next)
);

module.exports = router;
