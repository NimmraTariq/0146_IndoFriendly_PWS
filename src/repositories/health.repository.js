'use strict';

const { sequelize, isDbConfigured } = require('../database');

class HealthRepository {
  async pingDatabase() {
    if (!isDbConfigured()) {
      return 'not_configured';
    }
    try {
      await sequelize.query('SELECT 1 AS ok;', { timeout: 2000 });
      return 'connected';
    } catch {
      return 'unreachable';
    }
  }
}

module.exports = new HealthRepository();
