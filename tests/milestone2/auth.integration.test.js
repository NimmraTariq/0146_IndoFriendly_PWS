'use strict';

// Ensure integration tests never trip the auth rate limiter unintentionally
process.env.AUTH_RATE_LIMIT_MAX = '100';

const request = require('supertest');
const app = require('../../src/app');
const userRepository = require('../../src/repositories/user.repository');
const authTokenRepository = require('../../src/repositories/authToken.repository');
const { signAccessToken } = require('../../src/utils/jwt');

describe('Milestone 2 Integration — /api/v1/auth/* and /api/v1/me', () => {
  let usersByEmail;
  let usersById;
  let tokensByHash;
  let nextUserId;
  let nextTokenId;

  beforeEach(() => {
    jest.restoreAllMocks();
    usersByEmail = new Map();
    usersById = new Map();
    tokensByHash = new Map();
    nextUserId = 1;
    nextTokenId = 1;

    jest.spyOn(userRepository, 'findByEmail').mockImplementation(async (email) => usersByEmail.get(email) || null);
    jest.spyOn(userRepository, 'findById').mockImplementation(async (id) => usersById.get(id) || null);
    jest.spyOn(userRepository, 'createStudent').mockImplementation(async ({ name, email, passwordHash, homeCountry }) => {
      const user = {
        id: nextUserId++,
        name,
        email,
        password_hash: passwordHash,
        role: 'STUDENT',
        home_country: homeCountry,
        avatar_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      usersByEmail.set(email, user);
      usersById.set(user.id, user);
      return user;
    });

    jest.spyOn(authTokenRepository, 'create').mockImplementation(async ({ userId, tokenHash, expiresAt }) => {
      const token = {
        id: nextTokenId++,
        user_id: userId,
        token_hash: tokenHash,
        expires_at: expiresAt,
        revoked_at: null,
        created_at: new Date(),
      };
      tokensByHash.set(tokenHash, token);
      return token;
    });

    jest.spyOn(authTokenRepository, 'findByTokenHash').mockImplementation(
      async (tokenHash) => tokensByHash.get(tokenHash) || null
    );

    jest.spyOn(authTokenRepository, 'revokeByHash').mockImplementation(async (tokenHash) => {
      const token = tokensByHash.get(tokenHash);
      if (token && token.revoked_at === null) {
        token.revoked_at = new Date();
        return 1;
      }
      return 0;
    });

    jest
      .spyOn(authTokenRepository, 'rotateToken')
      .mockImplementation(async ({ oldTokenId, userId, newTokenHash, newExpiresAt }) => {
        for (const t of tokensByHash.values()) {
          if (t.id === oldTokenId) t.revoked_at = new Date();
        }
        const newToken = {
          id: nextTokenId++,
          user_id: userId,
          token_hash: newTokenHash,
          expires_at: newExpiresAt,
          revoked_at: null,
          created_at: new Date(),
        };
        tokensByHash.set(newTokenHash, newToken);
        return newToken;
      });
  });

  test('Full auth lifecycle: register -> login -> /me -> refresh -> reuse rejected -> logout', async () => {
    // 1. Register rejects role injection
    const roleAttempt = await request(app).post('/api/v1/auth/register').send({
      name: 'Hacker',
      email: 'hacker@example.com',
      home_country: 'Nowhere',
      password: 'Password1',
      role: 'ADMIN',
    });
    expect(roleAttempt.status).toBe(422);
    expect(roleAttempt.body.errors.role).toBeDefined();

    // 2. Register succeeds
    const reg = await request(app).post('/api/v1/auth/register').send({
      name: 'Sara Khan',
      email: 'Sara@Example.com',
      home_country: 'Pakistan',
      password: 'Password1',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.success).toBe(true);
    expect(reg.body.data.user.role).toBe('STUDENT');
    expect(reg.body.data.user.email).toBe('sara@example.com');
    expect(reg.body.data.user.password_hash).toBeUndefined();

    // 3. Duplicate email rejected with 409
    const dup = await request(app).post('/api/v1/auth/register').send({
      name: 'Sara Again',
      email: 'sara@example.com',
      home_country: 'Pakistan',
      password: 'Password1',
    });
    expect(dup.status).toBe(409);

    // 4. Login wrong password returns 401
    const badLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'sara@example.com',
      password: 'WrongPassword1',
    });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.message).toBe('Invalid email or password');

    // 5. Login succeeds
    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'sara@example.com',
      password: 'Password1',
    });
    expect(login.status).toBe(200);
    expect(login.body.data.accessToken).toBeTruthy();
    expect(login.body.data.refreshToken).toBeTruthy();
    expect(login.body.data.role).toBe('STUDENT');
    expect(login.body.data.profile.password_hash).toBeUndefined();

    const { accessToken, refreshToken } = login.body.data;

    // 6. GET /api/v1/me protected checks
    const meNoAuth = await request(app).get('/api/v1/me');
    expect(meNoAuth.status).toBe(401);

    const expiredJwt = signAccessToken({ id: 1, role: 'STUDENT' }, { expiresIn: '-10s' });
    const meExpired = await request(app).get('/api/v1/me').set('Authorization', `Bearer ${expiredJwt}`);
    expect(meExpired.status).toBe(401);

    const meOk = await request(app).get('/api/v1/me').set('Authorization', `Bearer ${accessToken}`);
    expect(meOk.status).toBe(200);
    expect(meOk.body.data.email).toBe('sara@example.com');
    expect(meOk.body.data.password_hash).toBeUndefined();

    // 7. Refresh rotates token
    const refreshed = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.accessToken).toBeTruthy();
    expect(refreshed.body.data.refreshToken).toBeTruthy();
    expect(refreshed.body.data.refreshToken).not.toBe(refreshToken);

    // 8. Reusing old refresh token returns 401
    const reuse = await request(app).post('/api/v1/auth/refresh').send({ refreshToken });
    expect(reuse.status).toBe(401);

    // 9. Logout is idempotent
    const newRefresh = refreshed.body.data.refreshToken;
    const logout1 = await request(app).post('/api/v1/auth/logout').send({ refreshToken: newRefresh });
    expect(logout1.status).toBe(200);

    const logout2 = await request(app).post('/api/v1/auth/logout').send({ refreshToken: newRefresh });
    expect(logout2.status).toBe(200);

    // 10. Refreshing logged-out token returns 401
    const afterLogout = await request(app).post('/api/v1/auth/refresh').send({ refreshToken: newRefresh });
    expect(afterLogout.status).toBe(401);
  });

  test('Swagger /api-docs.json includes all Milestone 2 auth and profile endpoints', async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    expect(res.body.paths['/api/v1/auth/register']).toBeDefined();
    expect(res.body.paths['/api/v1/auth/login']).toBeDefined();
    expect(res.body.paths['/api/v1/auth/refresh']).toBeDefined();
    expect(res.body.paths['/api/v1/auth/logout']).toBeDefined();
    expect(res.body.paths['/api/v1/me']).toBeDefined();
  });
});
