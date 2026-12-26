'use strict';

const app = require('./app');
const env = require('./config/env');
const { sequelize } = require('./database');

const server = app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[IndoFriendly] API listening on port ${env.port} (${env.nodeEnv})`);
  // eslint-disable-next-line no-console
  console.log(`[IndoFriendly] Swagger UI available at http://localhost:${env.port}/api-docs`);
});

async function shutdown(signal) {
  // eslint-disable-next-line no-console
  console.log(`[IndoFriendly] ${signal} received, closing server...`);
  server.close(async () => {
    try {
      await sequelize.close();
    } catch {
      // Ignore close error on shutdown
    }
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server;
