'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const email = (process.env.ADMIN_EMAIL || 'admin@indofriendly.local').trim().toLowerCase();
    const name = (process.env.ADMIN_NAME || 'IndoFriendly Admin').trim();
    const password = process.env.ADMIN_PASSWORD || 'Admin1234!';

    const [existing] = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email = :email LIMIT 1;',
      { replacements: { email } }
    );

    if (existing.length > 0) {
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const now = new Date();

    await queryInterface.bulkInsert('users', [
      {
        name,
        email,
        password_hash: passwordHash,
        role: 'ADMIN',
        home_country: null,
        avatar_url: null,
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    const email = (process.env.ADMIN_EMAIL || 'admin@indofriendly.local').trim().toLowerCase();
    await queryInterface.bulkDelete('users', { email, role: 'ADMIN' });
  },
};
