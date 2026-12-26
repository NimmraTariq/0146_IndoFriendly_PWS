'use strict';

const { models } = require('../database');

class UserRepository {
  async findByEmail(email) {
    return models.User.findOne({ where: { email } });
  }

  async findById(id) {
    return models.User.findByPk(id);
  }

  async createStudent({ name, email, passwordHash, homeCountry }) {
    return models.User.create({
      name,
      email,
      password_hash: passwordHash,
      role: 'STUDENT',
      home_country: homeCountry,
    });
  }
}

module.exports = new UserRepository();
