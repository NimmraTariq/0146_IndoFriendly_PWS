'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('media_files', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      uploaded_by: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      place_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'places', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      original_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      stored_name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      mime_type: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      size_bytes: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      storage_path: {
        type: Sequelize.STRING(500),
        allowNull: false,
      },
      public_url: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      caption: {
        type: Sequelize.STRING(255),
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

    await queryInterface.addIndex('media_files', ['uploaded_by'], { name: 'idx_media_files_uploaded_by' });
    await queryInterface.addIndex('media_files', ['place_id'], { name: 'idx_media_files_place_id' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('media_files');
  },
};
