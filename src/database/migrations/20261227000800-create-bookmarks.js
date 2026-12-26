'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bookmarks', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      place_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'places', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      note: {
        type: Sequelize.STRING(500),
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

    await queryInterface.addConstraint('bookmarks', {
      fields: ['user_id', 'place_id'],
      type: 'unique',
      name: 'uq_bookmarks_user_place',
    });
    await queryInterface.addIndex('bookmarks', ['user_id'], { name: 'idx_bookmarks_user_id' });
    await queryInterface.addIndex('bookmarks', ['place_id'], { name: 'idx_bookmarks_place_id' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('bookmarks');
  },
};
