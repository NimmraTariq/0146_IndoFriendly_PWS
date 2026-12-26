'use strict';

const fs = require('fs');
const path = require('path');
const request = require('supertest');

const app = require('../../src/app');
const { sequelize, models } = require('../../src/database');
const healthRepository = require('../../src/repositories/health.repository');
const ApiError = require('../../src/utils/ApiError');
const {
  signAccessToken,
  verifyAccessToken,
  generateRefreshToken,
  hashToken,
} = require('../../src/utils/jwt');
const authenticate = require('../../src/middlewares/auth');
const requireRole = require('../../src/middlewares/rbac');
const errorHandler = require('../../src/middlewares/errorHandler');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('Milestone 1 — Core Express App, Swagger & Security Headers', () => {
  beforeEach(() => {
    jest.spyOn(healthRepository, 'pingDatabase').mockResolvedValue('connected');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('GET /api/v1/health returns 200 with standard envelope & headers', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      message: 'IndoFriendly API is running',
      errors: null,
    });
    expect(res.body.data).toMatchObject({
      status: 'ok',
      environment: expect.any(String),
      database: expect.stringMatching(/^(connected|not_configured|unreachable)$/),
    });
    expect(res.body.data.time).toBeTruthy();

    // Helmet & rate limiter headers
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['ratelimit-limit'] || res.headers['x-ratelimit-limit']).toBeDefined();
  });

  test('POST /api/v1/health returns 405 Method Not Allowed', async () => {
    const res = await request(app).post('/api/v1/health').send({});
    expect(res.status).toBe(405);
    expect(res.body.success).toBe(false);
    expect(res.body.data).toBeNull();
  });

  test('GET /api/v1/non-existent returns 404 JSON envelope', async () => {
    const res = await request(app).get('/api/v1/non-existent');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({
      success: false,
      data: null,
      errors: null,
    });
  });

  test('GET /api-docs.json returns valid OpenAPI 3.0.3 spec with bearerAuth', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.components.securitySchemes.bearerAuth).toBeDefined();
    expect(res.body.paths['/api/v1/health']).toBeDefined();
  });

  test('GET /api-docs/ serves Swagger UI HTML', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.status).toBe(200);
    expect(res.text).toMatch(/swagger/i);
  });

  test('Malformed JSON request body returns 400 JSON envelope', async () => {
    const res = await request(app)
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{ invalid json');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/valid JSON/i);
  });
});

describe('Milestone 1 — JWT, Auth, RBAC & ErrorHandler', () => {
  test('signAccessToken / verifyAccessToken round-trip works', () => {
    const token = signAccessToken({ id: 7, role: 'STUDENT' });
    const claims = verifyAccessToken(token);
    expect(claims.sub).toBe('7');
    expect(claims.role).toBe('STUDENT');
  });

  test('verifyAccessToken throws 401 for tampered token', () => {
    const token = signAccessToken({ id: 7, role: 'STUDENT' });
    expect(() => verifyAccessToken(`${token}tamper`)).toThrow(ApiError);
    try {
      verifyAccessToken(`${token}tamper`);
    } catch (err) {
      expect(err.status).toBe(401);
    }
  });

  test('verifyAccessToken throws 401 for expired token', () => {
    const token = signAccessToken({ id: 7, role: 'STUDENT' }, { expiresIn: '-10s' });
    try {
      verifyAccessToken(token);
      throw new Error('Expected error');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      expect(err.status).toBe(401);
      expect(err.message).toMatch(/expired/i);
    }
  });

  test('generateRefreshToken and hashToken produce 64-char SHA-256 hex digest', () => {
    const raw = generateRefreshToken();
    const digest = hashToken(raw);
    expect(raw.length).toBeGreaterThanOrEqual(40);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(digest).not.toBe(raw);
  });

  test('authenticate rejects missing Bearer header with 401', () => {
    const next = jest.fn();
    authenticate({ headers: {} }, {}, next);
    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(401);
  });

  test('authenticate attaches req.user for valid Bearer JWT', () => {
    const token = signAccessToken({ id: 15, role: 'ADMIN' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const next = jest.fn();
    authenticate(req, {}, next);
    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({ id: 15, role: 'ADMIN' });
  });

  test('requireRole rejects wrong role with 403 and allows matching role', () => {
    const middleware = requireRole('ADMIN');
    const nextDeny = jest.fn();
    middleware({ user: { id: 1, role: 'STUDENT' } }, {}, nextDeny);
    expect(nextDeny.mock.calls[0][0].status).toBe(403);

    const nextAllow = jest.fn();
    middleware({ user: { id: 2, role: 'ADMIN' } }, {}, nextAllow);
    expect(nextAllow).toHaveBeenCalledWith();
  });

  test('errorHandler formats ApiError and hides internal errors in production', () => {
    const resApi = createMockRes();
    errorHandler(new ApiError(422, 'Validation failed', { email: 'Required' }), {}, resApi, () => {});
    expect(resApi.statusCode).toBe(422);
    expect(resApi.body).toEqual({
      success: false,
      message: 'Validation failed',
      data: null,
      errors: { email: 'Required' },
    });

    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    const resProd = createMockRes();
    errorHandler(new Error('sensitive db password leak'), {}, resProd, () => {});
    process.env.NODE_ENV = prevEnv;
    expect(resProd.statusCode).toBe(500);
    expect(resProd.body.message).toBe('Internal server error');
  });
});

describe('Milestone 1 — Sequelize Models, Associations (1:N & M:N), Migrations & Seeders', () => {
  test('all 11 Sequelize models are registered on sequelize.models', () => {
    const expectedModels = [
      'User',
      'AuthToken',
      'Category',
      'Place',
      'Tag',
      'PlaceTag',
      'AiExplanation',
      'ChatSession',
      'ChatMessage',
      'Bookmark',
      'MediaFile',
    ];
    for (const name of expectedModels) {
      expect(sequelize.models[name]).toBeDefined();
      expect(models[name]).toBeDefined();
    }
    expect(Object.keys(sequelize.models)).toHaveLength(11);
  });

  test('1:N and M:N associations are properly configured', () => {
    expect(models.Place.associations.tags.associationType).toBe('BelongsToMany');
    expect(models.Tag.associations.places.associationType).toBe('BelongsToMany');
    expect(models.Place.associations.tags.through.model.name).toBe('PlaceTag');

    expect(models.ChatSession.associations.messages.associationType).toBe('HasMany');
    expect(models.ChatMessage.associations.session.associationType).toBe('BelongsTo');

    expect(models.User.associations.authTokens.associationType).toBe('HasMany');
    expect(models.User.associations.createdPlaces.associationType).toBe('HasMany');
    expect(models.User.associations.aiExplanations.associationType).toBe('HasMany');
    expect(models.User.associations.chatSessions.associationType).toBe('HasMany');
    expect(models.User.associations.bookmarks.associationType).toBe('HasMany');
    expect(models.User.associations.uploadedMedia.associationType).toBe('HasMany');

    expect(models.Place.associations.bookmarks.associationType).toBe('HasMany');
    expect(models.Place.associations.mediaFiles.associationType).toBe('HasMany');
  });

  test('all 9 migrations export up() and down()', () => {
    const migrationsDir = path.resolve(__dirname, '../../src/database/migrations');
    const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.js')).sort();
    expect(files).toHaveLength(9);
    for (const file of files) {
      const migration = require(path.join(migrationsDir, file));
      expect(typeof migration.up).toBe('function');
      expect(typeof migration.down).toBe('function');
    }
  });

  test('all 4 seeders export up() and down() with expected counts', () => {
    const seedersDir = path.resolve(__dirname, '../../src/database/seeders');
    const files = fs.readdirSync(seedersDir).filter((f) => f.endsWith('.js')).sort();
    expect(files).toHaveLength(4);
    for (const file of files) {
      const seeder = require(path.join(seedersDir, file));
      expect(typeof seeder.up).toBe('function');
      expect(typeof seeder.down).toBe('function');
    }

    const { CATEGORIES } = require('../../src/database/seeders/20261227010100-seed-categories');
    const { TAGS } = require('../../src/database/seeders/20261227010200-seed-tags');
    const { PLACES } = require('../../src/database/seeders/20261227010400-seed-places-and-tags');

    expect(CATEGORIES).toHaveLength(5);
    expect(TAGS).toHaveLength(10);
    expect(PLACES).toHaveLength(20);

    for (const cat of CATEGORIES) {
      const perCat = PLACES.filter((p) => p.category === cat.name);
      expect(perCat).toHaveLength(4);
    }

    const tagSlugs = new Set(TAGS.map((t) => t.slug));
    for (const place of PLACES) {
      for (const slug of place.tags) {
        expect(tagSlugs.has(slug)).toBe(true);
      }
    }
  });
});
