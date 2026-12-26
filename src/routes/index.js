'use strict';

const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const meRoutes = require('./me.routes');
const categoryRoutes = require('./category.routes');
const tagRoutes = require('./tag.routes');
const placeRoutes = require('./place.routes');
const bookmarkRoutes = require('./bookmark.routes');
const aiRoutes = require('./ai.routes');
const chatRoutes = require('./chat.routes');
const mediaRoutes = require('./media.routes');

const router = express.Router();

// Milestone 1: System health
router.use('/health', healthRoutes);

// Milestone 2: Authentication, session lifecycle & profile
router.use('/auth', authRoutes);
router.use('/me', meRoutes);

// Milestone 3: Local Guide, Categories, Tags (M:N) & Bookmarks CRUDS
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/places', placeRoutes);
router.use('/bookmarks', bookmarkRoutes);

// Milestone 4: AI Assistant & Multi-Turn AI Translator Chat CRUDS
router.use('/ai', aiRoutes);
router.use('/chat', chatRoutes);

// Milestone 5: Multer File Upload & Media CRUDS
router.use('/media', mediaRoutes);

module.exports = router;
