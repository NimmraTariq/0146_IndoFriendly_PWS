'use strict';

const TAGS = [
  { name: 'Halal', slug: 'halal' },
  { name: 'Near UMY', slug: 'near-umy' },
  { name: 'Budget Friendly', slug: 'budget-friendly' },
  { name: 'Spicy', slug: 'spicy' },
  { name: 'Sweet', slug: 'sweet' },
  { name: 'Vegetarian Friendly', slug: 'vegetarian-friendly' },
  { name: 'English Friendly', slug: 'english-friendly' },
  { name: 'Imported', slug: 'imported' },
  { name: 'Traditional', slug: 'traditional' },
  { name: 'Student Favorite', slug: 'student-favorite' },
];

module.exports = {
  TAGS,

  async up(queryInterface) {
    const [existing] = await queryInterface.sequelize.query('SELECT slug FROM tags;');
    const existingSlugs = new Set(existing.map((r) => r.slug));
    const now = new Date();

    const toInsert = TAGS.filter((t) => !existingSlugs.has(t.slug)).map((t) => ({
      ...t,
      created_at: now,
      updated_at: now,
    }));

    if (toInsert.length > 0) {
      await queryInterface.bulkInsert('tags', toInsert);
    }
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('tags', {
      slug: TAGS.map((t) => t.slug),
    });
  },
};
