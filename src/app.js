'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');

const env = require('./config/env');
const swaggerSpec = require('./config/swagger');
const { apiLimiter } = require('./middlewares/rateLimiter');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const apiV1Routes = require('./routes');

const app = express();

// Trust reverse proxy headers (Vercel / Nginx / Tailscale gateway)
app.set('trust proxy', 1);

// Security & CORS headers
app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  })
);

// Body parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// API documentation (OpenAPI JSON + interactive Swagger UI)
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.status(200).send(swaggerSpec);
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));

// Global rate limiter for versioned API
app.use('/api/v1', apiLimiter, apiV1Routes);

// Root convenience redirect / info
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'IndoFriendly REST API',
    data: {
      health: '/api/v1/health',
      docs: '/api-docs',
      openapi: '/api-docs.json',
    },
    errors: null,
  });
});

// 404 & global error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
