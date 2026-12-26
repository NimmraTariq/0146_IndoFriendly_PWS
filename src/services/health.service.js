'use strict';

const env = require('../config/env');
const healthRepository = require('../repositories/health.repository');

class HealthService {
  async getStatus() {
    const database = await healthRepository.pingDatabase();
    return {
      status: 'ok',
      time: new Date().toISOString(),
      environment: env.nodeEnv,
      database,
    };
  }
}

module.exports = new HealthService();
