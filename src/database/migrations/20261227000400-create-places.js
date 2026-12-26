'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('places', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      category_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'categories', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      created_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },
      name: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      address: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      area: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      price_level: {
        type: Sequelize.ENUM('BUDGET', 'MODERATE', 'PREMIUM'),
        allowNull: false,
      },
      country_or_cuisine: {
        type: Sequelize.STRING(80),
        allowNull: true,
      },
      taste_tag: {
        type: Sequelize.STRING(50),
        allowNull: true,
      },
      opening_hours: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      contact_info: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    await queryInterface.addIndex('places', ['category_id'], { name: 'idx_places_category_id' });
    await queryInterface.addIndex('places', ['created_by'], { name: 'idx_places_created_by' });
    await queryInterface.addIndex('places', ['name'], { name: 'idx_places_name' });
    await queryInterface.addIndex('places', ['price_level'], { name: 'idx_places_price_level' });
    await queryInterface.addIndex('places', ['country_or_cuisine'], { name: 'idx_places_country_or_cuisine' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('places');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_places_price_level";');
  },
};
