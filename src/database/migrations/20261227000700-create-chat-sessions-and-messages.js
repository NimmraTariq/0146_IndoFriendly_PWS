'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('chat_sessions', {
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
      title: {
        type: Sequelize.STRING(150),
        allowNull: false,
      },
      source_lang: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: 'en',
      },
      target_lang: {
        type: Sequelize.STRING(10),
        allowNull: false,
        defaultValue: 'id',
      },
      mode: {
        type: Sequelize.ENUM('CASUAL_TRANSLATE', 'FORMAL_TRANSLATE', 'CULTURE_BUDDY'),
        allowNull: false,
        defaultValue: 'CASUAL_TRANSLATE',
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

    await queryInterface.addIndex('chat_sessions', ['user_id', 'updated_at'], {
      name: 'idx_chat_sessions_user_updated',
    });
    await queryInterface.addIndex('chat_sessions', ['mode'], { name: 'idx_chat_sessions_mode' });

    await queryInterface.createTable('chat_messages', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      session_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'chat_sessions', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      sender: {
        type: Sequelize.ENUM('USER', 'ASSISTANT'),
        allowNull: false,
      },
      original_text: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      translated_text: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      cultural_note: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      provider: {
        type: Sequelize.ENUM('OPENROUTER', 'GEMINI'),
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW'),
      },
    });

    await queryInterface.addIndex('chat_messages', ['session_id', 'created_at'], {
      name: 'idx_chat_messages_session_created',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('chat_messages');
    await queryInterface.dropTable('chat_sessions');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_chat_messages_sender";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_chat_messages_provider";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_chat_sessions_mode";');
  },
};
