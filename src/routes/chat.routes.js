'use strict';

const express = require('express');
const chatController = require('../controllers/chat.controller');
const authenticate = require('../middlewares/auth');
const requireRole = require('../middlewares/rbac');
const validate = require('../middlewares/validate');
const {
  validateCreateSession,
  validateUpdateSession,
  validateSendMessage,
} = require('../validators/chat.validator');

const router = express.Router();

router.use(authenticate, requireRole('STUDENT'));

/**
 * @openapi
 * /api/v1/chat/sessions:
 *   get:
 *     tags: [AI Translator Chat]
 *     summary: List and search student translator chat sessions
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: q, schema: { type: string } }
 *       - { in: query, name: mode, schema: { type: string, enum: [CASUAL_TRANSLATE, FORMAL_TRANSLATE, CULTURE_BUDDY] } }
 *     responses:
 *       200: { description: Sessions retrieved }
 *   post:
 *     tags: [AI Translator Chat]
 *     summary: Create a new AI translator chat session (STUDENT only)
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ChatSessionInput' }
 *     responses:
 *       201: { description: Session created }
 *       422: { description: Validation failed }
 */
router.get('/sessions', (req, res, next) => chatController.list(req, res, next));
router.post('/sessions', validate(validateCreateSession), (req, res, next) =>
  chatController.create(req, res, next)
);

/**
 * @openapi
 * /api/v1/chat/sessions/{id}:
 *   get:
 *     tags: [AI Translator Chat]
 *     summary: Get own chat session with ordered message history
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Session retrieved }
 *       404: { description: Not found }
 *   patch:
 *     tags: [AI Translator Chat]
 *     summary: Rename session or switch languages/mode
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Session updated }
 *       404: { description: Not found }
 *   delete:
 *     tags: [AI Translator Chat]
 *     summary: Delete session (cascades chat_messages)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Session deleted }
 *       404: { description: Not found }
 */
router.get('/sessions/:id', (req, res, next) => chatController.show(req, res, next));
router.patch('/sessions/:id', validate(validateUpdateSession), (req, res, next) =>
  chatController.update(req, res, next)
);
router.delete('/sessions/:id', (req, res, next) => chatController.remove(req, res, next));

/**
 * @openapi
 * /api/v1/chat/sessions/{id}/messages:
 *   post:
 *     tags: [AI Translator Chat]
 *     summary: Send a message and receive a contextual AI translation
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ChatMessageInput' }
 *     responses:
 *       201: { description: User and assistant messages returned }
 *       404: { description: Session not found }
 *       502: { description: AI provider error }
 *       504: { description: AI provider timeout }
 */
router.post('/sessions/:id/messages', validate(validateSendMessage), (req, res, next) =>
  chatController.sendMessage(req, res, next)
);

module.exports = router;
