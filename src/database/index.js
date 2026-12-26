'use strict';

const fs = require('fs');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');
const dbConfigs = require('../config/database');
const env = require('../config/env');

const envKey = env.nodeEnv === 'production' ? 'production' : env.nodeEnv === 'test' ? 'test' : 'development';
const config = dbConfigs[envKey];

let sequelize;
if (config.use_env_variable && process.env[config.use_env_variable]) {
  sequelize = new Sequelize(process.env[config.use_env_variable], config);
} else {
  sequelize = new Sequelize(config.database, config.username, config.password, config);
}

const modelsDir = path.resolve(__dirname, '../models');
const models = {};

fs.readdirSync(modelsDir)
  .filter((file) => file.endsWith('.js') && !file.startsWith('.'))
  .sort()
  .forEach((file) => {
    const defineModel = require(path.join(modelsDir, file));
    const model = defineModel(sequelize, DataTypes);
    models[model.name] = model;
  });

Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

module.exports = {
  sequelize,
  Sequelize,
  models,
  isDbConfigured: () => Boolean(env.db.url || process.env.DB_HOST || process.env.DB_NAME),
};
