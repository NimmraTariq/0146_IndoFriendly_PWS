'use strict';

require('dotenv').config();

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toBool = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  return String(value).toLowerCase() === 'true' || String(value) === '1';
};

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: toInt(process.env.PORT, 3000),
  corsOrigin: process.env.CORS_ORIGIN || '*',

  db: {
    url: process.env.DATABASE_URL || '',
    host: process.env.DB_HOST || '127.0.0.1',
    port: toInt(process.env.DB_PORT, 5432),
    name: process.env.DB_NAME || 'indofriendly',
    user: process.env.DB_USER || 'postgres',
    pass: process.env.DB_PASS || '',
    ssl: toBool(process.env.DB_SSL, false),
    sslRejectUnauthorized: toBool(process.env.DB_SSL_REJECT_UNAUTHORIZED, false),
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev_only_change_me_at_least_32_characters_long',
    accessTtl: process.env.JWT_ACCESS_TTL || '15m',
    refreshTtlSeconds: toInt(process.env.JWT_REFRESH_TTL_SECONDS, 604800),
    issuer: process.env.JWT_ISSUER || 'indofriendly',
  },

  rateLimit: {
    windowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    max: toInt(process.env.RATE_LIMIT_MAX, 100),
    authWindowMs: toInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    authMax: toInt(process.env.AUTH_RATE_LIMIT_MAX, 20),
  },

  ai: {
    provider: (process.env.AI_PROVIDER || 'openrouter').toLowerCase(),
    timeoutMs: toInt(process.env.AI_TIMEOUT_MS, 30000),
    openrouter: {
      apiKey: process.env.OPENROUTER_API_KEY || '',
      model: process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001',
    },
    gemini: {
      apiKey: process.env.GEMINI_API_KEY || '',
      model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    },
  },

  storage: {
    uploadDir: process.env.UPLOAD_DIR || 'uploads',
    maxUploadSizeBytes: toInt(process.env.MAX_UPLOAD_SIZE_BYTES, 5 * 1024 * 1024),
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseBucket: process.env.SUPABASE_STORAGE_BUCKET || 'indofriendly-media',
  },

  deployment: {
    tailscalePrivateHost: process.env.TAILSCALE_PRIVATE_HOST || '',
    publicApiBaseUrl: process.env.PUBLIC_API_BASE_URL || 'http://localhost:3000',
  },
};

module.exports = env;
