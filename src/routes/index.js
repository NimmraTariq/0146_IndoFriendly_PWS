'use strict';

const express = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const meRoutes = require('./me.routes');

const router = express.Router();

// Milestone 1: System health
router.use('/health', healthRoutes);

// Milestone 2: Authentication, session lifecycle & profile
router.use('/auth', authRoutes);
router.use('/me', meRoutes);

// Milestone 3: router.use('/categories', categoryRoutes); router.use('/tags', tagRoutes); router.use('/places', placeRoutes); router.use('/bookmarks', bookmarkRoutes);
// Milestone 4: router.use('/ai', aiRoutes); router.use('/chat', chatRoutes);
// Milestone 5: router.use('/media', mediaRoutes);

module.exports = router;
