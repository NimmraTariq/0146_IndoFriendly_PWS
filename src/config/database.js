'use strict';

require('dotenv').config();

const pg = require('pg');

const toBool = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  return String(value).toLowerCase() === 'true' || String(value) === '1';
};

const useSsl = toBool(process.env.DB_SSL, Boolean(process.env.DATABASE_URL));
const sslRejectUnauthorized = toBool(process.env.DB_SSL_REJECT_UNAUTHORIZED, false);

const sslOptions = useSsl
  ? {
      ssl: {
        require: true,
        rejectUnauthorized: sslRejectUnauthorized,
      },
    }
  : {};

const baseConfig = {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  dialectOptions: sslOptions,
  define: {
    underscored: true,
    freezeTableName: true,
  },
};

function buildConfig(overrides = {}) {
  if (process.env.DATABASE_URL) {
    return {
      ...baseConfig,
      use_env_variable: 'DATABASE_URL',
      ...overrides,
    };
  }
  return {
    ...baseConfig,
    username: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASS || null,
    database: process.env.DB_NAME || 'indofriendly',
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number.parseInt(process.env.DB_PORT || '5432', 10),
    ...overrides,
  };
}

module.exports = {
  development: buildConfig(),
  test: buildConfig({
    database: process.env.DB_NAME_TEST || process.env.DB_NAME || 'indofriendly_test',
  }),
  production: buildConfig({
    pool: {
      max: 3,
      min: 0,
      acquire: 30000,
      idle: 5000,
    },
  }),
};
