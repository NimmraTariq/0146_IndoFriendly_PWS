'use strict';

const express = require('express');
const mediaController = require('../controllers/media.controller');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const { uploadSingleImage } = require('../middlewares/upload');
const { validateUploadMetadata, validateUpdateMedia } = require('../validators/media.validator');

const router = express.Router();

router.use(authenticate);

/**
 * @openapi
 * /api/v1/media:
 *   get:
 *     tags: [Media]
 *     summary: List and search uploaded media files
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: q, schema: { type: string } }
 *       - { in: query, name: place_id, schema: { type: integer } }
 *     responses:
 *       200: { description: Media list retrieved }
 *   post:
 *     tags: [Media]
 *     summary: Upload a place image via Multer (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [file]
 *             properties:
 *               file: { type: string, format: binary }
 *               place_id: { type: integer }
 *               caption: { type: string }
 *     responses:
 *       201: { description: Media uploaded }
 *       403: { description: Forbidden (ADMIN only) }
 *       413: { description: File too large }
 *       422: { description: Invalid MIME type or metadata }
 */
router.get('/', (req, res, next) => mediaController.list(req, res, next));
router.post(
  '/',
  requireRole('ADMIN'),
  uploadSingleImage('file'),
  validate(validateUploadMetadata),
  (req, res, next) => mediaController.upload(req, res, next)
);

/**
 * @openapi
 * /api/v1/media/{id}:
 *   get:
 *     tags: [Media]
 *     summary: Get media file metadata by ID
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Media retrieved }
 *       404: { description: Not found }
 *   patch:
 *     tags: [Media]
 *     summary: Update media caption or linked place_id (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Media updated }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 *   delete:
 *     tags: [Media]
 *     summary: Delete media record and stored file (ADMIN only)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Media deleted }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 */
router.get('/:id', (req, res, next) => mediaController.show(req, res, next));
router.patch('/:id', requireRole('ADMIN'), validate(validateUpdateMedia), (req, res, next) =>
  mediaController.update(req, res, next)
);
router.delete('/:id', requireRole('ADMIN'), (req, res, next) =>
  mediaController.remove(req, res, next)
);

module.exports = router;
