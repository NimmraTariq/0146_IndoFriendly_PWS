'use strict';

const express = require('express');
const aiController = require('../controllers/ai.controller');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const { validateAsk, validateUpdateNote } = require('../validators/ai.validator');

const router = express.Router();

router.use(authenticate, requireRole('STUDENT'));

/**
 * @openapi
 * /api/v1/ai/ask:
 *   post:
 *     tags: [AI Assistant]
 *     summary: Ask the AI language & culture assistant (STUDENT only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AiAskInput' }
 *     responses:
 *       201: { description: AI explanation generated and saved }
 *       403: { description: Forbidden (STUDENT only) }
 *       422: { description: Validation failed }
 *       502: { description: AI provider error (nothing saved) }
 *       504: { description: AI provider timeout (nothing saved) }
 */
router.post('/ask', validate(validateAsk), (req, res, next) => aiController.ask(req, res, next));

/**
 * @openapi
 * /api/v1/ai/history:
 *   get:
 *     tags: [AI Assistant]
 *     summary: List and search own AI explanation history (newest first)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: q, schema: { type: string } }
 *       - { in: query, name: topic, schema: { type: string, enum: [TRANSLATION, CULTURE] } }
 *     responses:
 *       200: { description: AI history retrieved }
 */
router.get('/history', (req, res, next) => aiController.list(req, res, next));

/**
 * @openapi
 * /api/v1/ai/history/{id}:
 *   get:
 *     tags: [AI Assistant]
 *     summary: Get own AI history entry
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Entry retrieved }
 *       404: { description: Not found or owned by another user }
 *   patch:
 *     tags: [AI Assistant]
 *     summary: Edit personal_note on own AI history entry
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Note updated }
 *       404: { description: Not found }
 *   delete:
 *     tags: [AI Assistant]
 *     summary: Permanently delete own AI history entry
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Deleted }
 *       404: { description: Not found }
 */
router.get('/history/:id', (req, res, next) => aiController.show(req, res, next));
router.patch('/history/:id', validate(validateUpdateNote), (req, res, next) =>
  aiController.updateNote(req, res, next)
);
router.delete('/history/:id', (req, res, next) => aiController.remove(req, res, next));

module.exports = router;
