'use strict';

const express = require('express');
const bookmarkController = require('../controllers/bookmark.controller');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const {
  validateCreateBookmark,
  validateUpdateBookmark,
} = require('../validators/bookmark.validator');

const router = express.Router();

router.use(authenticate, requireRole('STUDENT'));

/**
 * @openapi
 * /api/v1/bookmarks:
 *   get:
 *     tags: [Bookmarks]
 *     summary: List and search the student's bookmarked places
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: q, schema: { type: string } }
 *       - { in: query, name: category_id, schema: { type: integer } }
 *     responses:
 *       200: { description: Bookmarks retrieved }
 *       403: { description: Forbidden (STUDENT only) }
 *   post:
 *     tags: [Bookmarks]
 *     summary: Save a place bookmark (STUDENT only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Bookmark saved }
 *       404: { description: Place not found }
 *       409: { description: Already bookmarked }
 */
router.get('/', (req, res, next) => bookmarkController.list(req, res, next));
router.post('/', validate(validateCreateBookmark), (req, res, next) =>
  bookmarkController.create(req, res, next)
);

/**
 * @openapi
 * /api/v1/bookmarks/{id}:
 *   get:
 *     tags: [Bookmarks]
 *     summary: Get own bookmark by ID
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Bookmark retrieved }
 *       404: { description: Not found }
 *   patch:
 *     tags: [Bookmarks]
 *     summary: Update bookmark personal note
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Bookmark updated }
 *       404: { description: Not found }
 *   delete:
 *     tags: [Bookmarks]
 *     summary: Remove own bookmark
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Bookmark deleted }
 *       404: { description: Not found }
 */
router.get('/:id', (req, res, next) => bookmarkController.show(req, res, next));
router.patch('/:id', validate(validateUpdateBookmark), (req, res, next) =>
  bookmarkController.update(req, res, next)
);
router.delete('/:id', (req, res, next) => bookmarkController.remove(req, res, next));

module.exports = router;
