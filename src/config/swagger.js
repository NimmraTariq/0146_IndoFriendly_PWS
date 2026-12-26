'use strict';

const path = require('path');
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
        UserProfile: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Nimra Tariq' },
            email: { type: 'string', format: 'email', example: 'nimra@example.com' },
            role: { type: 'string', enum: ['ADMIN', 'STUDENT'], example: 'STUDENT' },
            home_country: { type: 'string', nullable: true, example: 'Pakistan' },
            avatar_url: { type: 'string', nullable: true, example: null },
            created_at: { type: 'string', format: 'date-time' },
            updated_at: { type: 'string', format: 'date-time' },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'home_country', 'password'],
          properties: {
            name: { type: 'string', minLength: 2, maxLength: 100, example: 'Aisha Rahman' },
            email: { type: 'string', format: 'email', maxLength: 191, example: 'aisha@example.com' },
            home_country: { type: 'string', minLength: 2, maxLength: 80, example: 'Malaysia' },
            password: { type: 'string', minLength: 8, example: 'Student123' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'aisha@example.com' },
            password: { type: 'string', example: 'Student123' },
          },
        },
        LoginResponse: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
            role: { type: 'string', enum: ['ADMIN', 'STUDENT'], example: 'STUDENT' },
            profile: { $ref: '#/components/schemas/UserProfile' },
          },
        },
        RefreshRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string' },
          },
        },
        RefreshResponse: {
          type: 'object',
          properties: {
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
          },
        },
        LogoutRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string' },
          },
        },
        CategoryInput: {
          type: 'object',
          required: ['name', 'group_type', 'description'],
          properties: {
            name: { type: 'string', example: 'Halal Bakeries' },
            group_type: { type: 'string', enum: ['GROCERY', 'CLOTHING', 'RESTAURANT'], example: 'RESTAURANT' },
            description: { type: 'string', example: 'Affordable bakeries popular with international students.' },
          },
        },
        TagInput: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'Student Favorite' },
            slug: { type: 'string', example: 'student-favorite' },
          },
        },
        PlaceInput: {
          type: 'object',
          required: ['name', 'category_id', 'address', 'area', 'description', 'price_level'],
          properties: {
            name: { type: 'string', example: 'Pasar Gamping' },
            category_id: { type: 'integer', example: 1 },
            address: { type: 'string', example: 'Jl. Wates Km 4.5, Gamping' },
            area: { type: 'string', example: 'Gamping' },
            description: { type: 'string', example: 'Traditional market near UMY.' },
            price_level: { type: 'string', enum: ['BUDGET', 'MODERATE', 'PREMIUM'], example: 'BUDGET' },
            country_or_cuisine: { type: 'string', nullable: true, example: 'Indonesia' },
            taste_tag: { type: 'string', nullable: true, example: 'spicy' },
            opening_hours: { type: 'string', nullable: true, example: '04:00 - 15:00' },
            contact_info: { type: 'string', nullable: true, example: null },
            tagIds: { type: 'array', items: { type: 'integer' }, example: [1, 2] },
          },
        },
        BookmarkInput: {
          type: 'object',
          required: ['place_id'],
          properties: {
            place_id: { type: 'integer', example: 1 },
            note: { type: 'string', nullable: true, example: 'Best spot for fresh spices.' },
          },
        },
        AiAskInput: {
          type: 'object',
          required: ['question'],
          properties: {
            topic: { type: 'string', enum: ['TRANSLATION', 'CULTURE'], default: 'TRANSLATION' },
            question: { type: 'string', example: 'How do students casually say I am hungry?' },
          },
        },
        ChatSessionInput: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', example: 'Ordering at Warung' },
            source_lang: { type: 'string', default: 'en', example: 'en' },
            target_lang: { type: 'string', default: 'id', example: 'id' },
            mode: {
              type: 'string',
              enum: ['CASUAL_TRANSLATE', 'FORMAL_TRANSLATE', 'CULTURE_BUDDY'],
              default: 'CASUAL_TRANSLATE',
            },
          },
        },
        ChatMessageInput: {
          type: 'object',
          required: ['text'],
          properties: {
            text: { type: 'string', example: 'Can I have iced tea without sugar?' },
          },
        },
      },
    },
  },
  apis: [path.join(__dirname, '../routes/*.js').replace(/\\/g, '/')],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
