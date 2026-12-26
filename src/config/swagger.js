'use strict';

const swaggerJsdoc = require('swagger-jsdoc');
const env = require('./env');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'IndoFriendly REST API',
      version: '1.0.0',
      description:
        'Web Service Development (PWS) & UCP 2 compliant RESTful API for IndoFriendly — a language, culture, AI Translator Chat, and local guide companion for international students in Indonesia.',
      contact: {
        name: 'Nimra Tariq — Universitas Muhammadiyah Yogyakarta',
      },
    },
    servers: [
      {
        url: env.deployment.publicApiBaseUrl,
        description: 'Active environment server',
      },
    ],
    tags: [
      { name: 'System', description: 'Service health and diagnostics' },
      { name: 'Auth', description: 'Registration, login, refresh token rotation, logout (Milestone 2)' },
      { name: 'Categories & Tags', description: 'Local guide taxonomy & M:N tags (Milestone 3)' },
      { name: 'Places', description: 'Local guide places CRUDS (Milestone 3)' },
      { name: 'Bookmarks', description: 'Student saved place bookmarks CRUDS (Milestone 3)' },
      { name: 'AI Assistant', description: 'Single-turn AI language & culture Q&A + history CRUDS (Milestone 4)' },
      { name: 'AI Translator Chat', description: 'Multi-turn AI translator chat sessions & messages CRUDS (Milestone 4)' },
      { name: 'Media', description: 'Multer file upload & media metadata CRUDS (Milestone 5)' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter HS256 JWT access token obtained from POST /api/v1/auth/login',
        },
      },
      schemas: {
        SuccessEnvelope: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'OK' },
            data: { type: 'object', nullable: true },
            errors: { type: 'object', nullable: true, example: null },
          },
        },
        ErrorEnvelope: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Validation failed' },
            data: { type: 'object', nullable: true, example: null },
            errors: { type: 'object', nullable: true },
          },
        },
        HealthResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            time: { type: 'string', format: 'date-time', example: '2026-12-27T00:00:00.000Z' },
            environment: { type: 'string', example: 'development' },
            database: {
              type: 'string',
              enum: ['connected', 'not_configured', 'unreachable'],
              example: 'connected',
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
