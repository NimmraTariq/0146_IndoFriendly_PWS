'use strict';

const CATEGORIES = [
  {
    name: 'Budget Groceries',
    group_type: 'GROCERY',
    description: 'Affordable markets and shops for everyday food and household items.',
  },
  {
    name: 'Imported Groceries',
    group_type: 'GROCERY',
    description: 'Shops that sell imported ingredients and products from other countries.',
  },
  {
    name: 'Cultural Clothing (Buy)',
    group_type: 'CLOTHING',
    description: 'Places to buy traditional or cultural clothing.',
  },
  {
    name: 'Cultural Clothing (Rent)',
    group_type: 'CLOTHING',
    description: 'Places to rent traditional or cultural clothing for events.',
  },
  {
    name: 'Restaurants',
    group_type: 'RESTAURANT',
    description: 'Restaurants and food places, including cuisines from different countries.',
  },
];

module.exports = {
  CATEGORIES,

  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query('SELECT name FROM categories;');
    const existingNames = new Set(existing.map((r) => r.name));
    const now = new Date();

    const toInsert = CATEGORIES.filter((c) => !existingNames.has(c.name)).map((c) => ({
      ...c,
      created_at: now,
      updated_at: now,
    }));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert('categories', toInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('categories', {
      name: CATEGORIES.map((c) => c.name),
    });
  },
};
