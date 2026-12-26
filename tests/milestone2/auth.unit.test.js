'use strict';

const bcrypt = require('bcryptjs');
const {
  validateRegister,
  validateLogin,
  validateRefresh,
  validateLogout,
} = require('../../src/validators/auth.validator');
const userRepository = require('../../src/repositories/user.repository');
const authTokenRepository = require('../../src/repositories/authToken.repository');
const authService = require('../../src/services/auth.service');
const ApiError = require('../../src/utils/ApiError');
const { verifyAccessToken, hashToken } = require('../../src/utils/jwt');

describe('Milestone 2 Unit — Auth Validators', () => {
  test('validateRegister accepts valid payload', () => {
    const errors = validateRegister({
      body: {
        name: 'Aisha Rahman',
        email: 'aisha@example.com',
        home_country: 'Malaysia',
        password: 'Password1',
      },
    });
    expect(errors).toEqual({});
  });

  test('validateRegister rejects role injection with role error', () => {
    const errors = validateRegister({
      body: {
        name: 'Evil User',
        email: 'evil@example.com',
        home_country: 'Nowhere',
        password: 'Password1',
        role: 'ADMIN',
      },
    });
    expect(errors.role).toMatch(/cannot be set/i);
  });

  test('validateRegister catches missing, short, and weak fields', () => {
    const errors = validateRegister({
      body: {
        name: 'A',
        email: 'not-an-email',
        home_country: '',
        password: 'short',
      },
    });
    expect(errors.name).toBeDefined();
    expect(errors.email).toBeDefined();
    expect(errors.home_country).toBeDefined();
    expect(errors.password).toBeDefined();
  });

  test('validateRegister rejects password missing digits or letters', () => {
    expect(
      validateRegister({
        body: { name: 'Valid Name', email: 'v@example.com', home_country: 'Japan', password: 'onlyletters' },
      }).password
    ).toBeDefined();
    expect(
      validateRegister({
        body: { name: 'Valid Name', email: 'v@example.com', home_country: 'Japan', password: '123456789' },
      }).password
    ).toBeDefined();
  });

  test('validateLogin, validateRefresh, validateLogout validate required fields', () => {
    expect(validateLogin({ body: {} })).toMatchObject({
      email: expect.any(String),
      password: expect.any(String),
    });
    expect(validateLogin({ body: { email: 'u@example.com', password: 'secret' } })).toEqual({});

    expect(validateRefresh({ body: {} }).refreshToken).toBeDefined();
    expect(validateRefresh({ body: { refreshToken: 'abc123' } })).toEqual({});

    expect(validateLogout({ body: { refreshToken: '   ' } }).refreshToken).toBeDefined();
    expect(validateLogout({ body: { refreshToken: 'abc123' } })).toEqual({});
  });
});

describe('Milestone 2 Unit — AuthService', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  test('register hashes password, forces STUDENT, and omits password_hash', async () => {
    jest.spyOn(userRepository, 'findByEmail').mockResolvedValue(null);
    const createSpy = jest.spyOn(userRepository, 'createStudent').mockImplementation(async (data) => ({
      id: 10,
      name: data.name,
      email: data.email,
      password_hash: data.passwordHash,
      role: 'STUDENT',
      home_country: data.homeCountry,
      avatar_url: null,
      created_at: new Date('2026-12-27T00:00:00Z'),
      updated_at: new Date('2026-12-27T00:00:00Z'),
    }));

    const result = await authService.register({
      name: '  Aisha Rahman  ',
      email: '  AISHA@Example.com ',
      home_country: '  Malaysia ',
      password: 'Password1',
    });

    expect(createSpy).toHaveBeenCalledTimes(1);
    const callArg = createSpy.mock.calls[0][0];
    expect(callArg.email).toBe('aisha@example.com');
    expect(await bcrypt.compare('Password1', callArg.passwordHash)).toBe(true);
    expect(result.user.role).toBe('STUDENT');
    expect(result.user.password_hash).toBeUndefined();
  });

  test('register throws 409 on duplicate email', async () => {
    jest.spyOn(userRepository, 'findByEmail').mockResolvedValue({ id: 1, email: 'dup@example.com' });
    await expect(
      authService.register({
        name: 'Dup User',
        email: 'dup@example.com',
        home_country: 'India',
        password: 'Password1',
      })
    ).rejects.toMatchObject({ status: 409 });
  });

  test('login returns uniform 401 for unknown email and wrong password', async () => {
    jest.spyOn(userRepository, 'findByEmail').mockResolvedValueOnce(null);
    await expect(authService.login({ email: 'missing@example.com', password: 'Password1' })).rejects.toMatchObject({
      status: 401,
      message: 'Invalid email or password',
    });

    const hash = await bcrypt.hash('CorrectPass1', 10);
    jest.spyOn(userRepository, 'findByEmail').mockResolvedValueOnce({
      id: 2,
      email: 'u@example.com',
      password_hash: hash,
      role: 'STUDENT',
    });
    await expect(authService.login({ email: 'u@example.com', password: 'WrongPassword1' })).rejects.toMatchObject({
      status: 401,
      message: 'Invalid email or password',
    });
  });

  test('login issues JWT + opaque refresh token and stores only SHA-256 hash', async () => {
    const hash = await bcrypt.hash('CorrectPass1', 10);
    jest.spyOn(userRepository, 'findByEmail').mockResolvedValue({
      id: 5,
      name: 'Budi',
      email: 'budi@example.com',
      password_hash: hash,
      role: 'STUDENT',
      home_country: 'Pakistan',
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
    });
    const tokenCreateSpy = jest.spyOn(authTokenRepository, 'create').mockResolvedValue({});

    const res = await authService.login({ email: 'budi@example.com', password: 'CorrectPass1' });
    expect(verifyAccessToken(res.accessToken).sub).toBe('5');
    expect(res.role).toBe('STUDENT');
    expect(res.profile.password_hash).toBeUndefined();
    expect(tokenCreateSpy).toHaveBeenCalledTimes(1);
    const saved = tokenCreateSpy.mock.calls[0][0];
    expect(saved.tokenHash).toBe(hashToken(res.refreshToken));
    expect(saved.tokenHash).not.toBe(res.refreshToken);
  });

  test('refresh rotates valid token and rejects missing/revoked/expired tokens with 401', async () => {
    jest.spyOn(authTokenRepository, 'findByTokenHash').mockResolvedValueOnce(null);
    await expect(authService.refresh({ refreshToken: 'unknown' })).rejects.toMatchObject({ status: 401 });

    jest.spyOn(authTokenRepository, 'findByTokenHash').mockResolvedValueOnce({
      id: 1,
      user_id: 5,
      revoked_at: new Date(),
      expires_at: new Date(Date.now() + 60000),
    });
    await expect(authService.refresh({ refreshToken: 'revoked' })).rejects.toMatchObject({ status: 401 });

    jest.spyOn(authTokenRepository, 'findByTokenHash').mockResolvedValueOnce({
      id: 2,
      user_id: 5,
      revoked_at: null,
      expires_at: new Date(Date.now() - 1000),
    });
    await expect(authService.refresh({ refreshToken: 'expired' })).rejects.toMatchObject({ status: 401 });

    jest.spyOn(authTokenRepository, 'findByTokenHash').mockResolvedValueOnce({
      id: 3,
      user_id: 5,
      revoked_at: null,
      expires_at: new Date(Date.now() + 60000),
    });
    jest.spyOn(userRepository, 'findById').mockResolvedValueOnce({ id: 5, role: 'STUDENT' });
    const rotateSpy = jest.spyOn(authTokenRepository, 'rotateToken').mockResolvedValueOnce({});

    const rotated = await authService.refresh({ refreshToken: 'valid-old-token' });
    expect(rotateSpy).toHaveBeenCalledTimes(1);
    expect(rotateSpy.mock.calls[0][0].oldTokenId).toBe(3);
    expect(rotated.refreshToken).not.toBe('valid-old-token');
    expect(verifyAccessToken(rotated.accessToken).sub).toBe('5');
  });

  test('logout revokes token hash idempotently', async () => {
    const revokeSpy = jest.spyOn(authTokenRepository, 'revokeByHash').mockResolvedValue(0);
    await expect(authService.logout({ refreshToken: 'any-token' })).resolves.toBeNull();
    expect(revokeSpy).toHaveBeenCalledWith(hashToken('any-token'));
  });

  test('getProfile returns safe profile or throws 404', async () => {
    jest.spyOn(userRepository, 'findById').mockResolvedValueOnce(null);
    await expect(authService.getProfile(999)).rejects.toBeInstanceOf(ApiError);

    jest.spyOn(userRepository, 'findById').mockResolvedValueOnce({
      id: 7,
      name: 'Admin User',
      email: 'admin@example.com',
      password_hash: 'secret',
      role: 'ADMIN',
      home_country: null,
      avatar_url: null,
      created_at: new Date(),
      updated_at: new Date(),
    });
    const profile = await authService.getProfile(7);
    expect(profile.role).toBe('ADMIN');
    expect(profile.home_country).toBeNull();
    expect(profile.password_hash).toBeUndefined();
  });
});
