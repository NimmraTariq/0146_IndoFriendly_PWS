'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const request = require('supertest');
const app = require('../../src/app');
const healthRepository = require('../../src/repositories/health.repository');

function loadEdgeMiddleware() {
  const filePath = path.resolve(__dirname, '../../middleware.js');
  const source = fs.readFileSync(filePath, 'utf8');
  const cjsSource = source
    .replace(/export\s+const\s+config\s*=/g, 'exports.config =')
    .replace(/export\s+default\s+function\s+middleware/g, 'exports.default = function middleware');
  const mod = { exports: {} };
  const fn = new Function('exports', 'module', 'URL', 'Response', 'Headers', 'crypto', cjsSource);
  fn(mod.exports, mod, URL, Response, Headers, globalThis.crypto);
  return mod.exports;
}

describe('Milestone 6 — Gateway Edge Middleware & Security Compliance', () => {
  const edge = loadEdgeMiddleware();

  beforeEach(() => {
    jest.spyOn(healthRepository, 'pingDatabase').mockResolvedValue('connected');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('Edge middleware handles OPTIONS CORS preflight with 204', () => {
    const req = { method: 'OPTIONS', url: 'https://api.example.com/api/v1/places', headers: new Headers() };
    const res = edge.default(req);
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(res.headers.get('X-Request-Id')).toBeTruthy();
  });

  test('Edge middleware allows public /health and /auth/login without Authorization header', () => {
    for (const p of ['/api/v1/health', '/api/v1/auth/login', '/api-docs/']) {
      const res = edge.default({ method: 'GET', url: `https://api.example.com${p}`, headers: new Headers() });
      expect(res.headers.get('x-middleware-next')).toBe('1');
      expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
      expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    }
  });

  test('Edge middleware rejects protected routes without Bearer token with 401', async () => {
    const res = edge.default({
      method: 'GET',
      url: 'https://api.example.com/api/v1/places',
      headers: new Headers(),
    });
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.message).toMatch(/Authorization/i);
  });

  test('Edge middleware forwards protected route with valid Bearer format', () => {
    const headers = new Headers({ Authorization: 'Bearer header.payload.sig' });
    const res = edge.default({
      method: 'GET',
      url: 'https://api.example.com/api/v1/places',
      headers,
    });
    expect(res.headers.get('x-middleware-next')).toBe('1');
    expect(res.headers.get('X-Request-Id')).toBeTruthy();
  });

  test('Express app applies Helmet security headers and CORS', async () => {
    const res = await request(app).get('/api/v1/health').set('Origin', 'https://client.example.com');
    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['access-control-allow-origin']).toBe('https://client.example.com');
  });

  test('Ensure syntax validity of middleware.js via vm.Script', () => {
    const filePath = path.resolve(__dirname, '../../middleware.js');
    const source = fs.readFileSync(filePath, 'utf8')
      .replace(/export\s+const\s+config\s*=/g, 'const config =')
      .replace(/export\s+default\s+/g, '');
    expect(() => new vm.Script(source)).not.toThrow();
  });
});
