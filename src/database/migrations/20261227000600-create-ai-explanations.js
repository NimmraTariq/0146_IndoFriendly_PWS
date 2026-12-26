'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ai_explanations', {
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
      topic: {
        type: Sequelize.ENUM('TRANSLATION', 'CULTURE'),
        allowNull: false,
      },
      question: {
        type: Sequelize.STRING(500),
        allowNull: false,
      },
      answer: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      personal_note: {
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

    await queryInterface.addIndex('ai_explanations', ['user_id', 'created_at'], {
      name: 'idx_ai_explanations_user_created',
    });
    await queryInterface.addIndex('ai_explanations', ['topic'], { name: 'idx_ai_explanations_topic' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('ai_explanations');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_ai_explanations_topic";');
  },
};
