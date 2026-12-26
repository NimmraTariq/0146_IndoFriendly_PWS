'use strict';

module.exports = (sequelize, DataTypes) => {
  const ChatMessage = sequelize.define(
    'ChatMessage',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      session_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sender: {
        type: DataTypes.ENUM('USER', 'ASSISTANT'),
        allowNull: false,
      },
      original_text: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      translated_text: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      cultural_note: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      provider: {
        type: DataTypes.ENUM('OPENROUTER', 'GEMINI'),
        allowNull: true,
      },
    },
    {
      tableName: 'chat_messages',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
      underscored: true,
    }
  );

  ChatMessage.associate = (models) => {
    ChatMessage.belongsTo(models.ChatSession, {
      foreignKey: 'session_id',
      as: 'session',
    });
  };

  return ChatMessage;
};
