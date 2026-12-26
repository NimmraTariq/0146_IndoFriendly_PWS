'use strict';

module.exports = (sequelize, DataTypes) => {
  const ChatSession = sequelize.define(
    'ChatSession',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      source_lang: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: 'en',
      },
      target_lang: {
        type: DataTypes.STRING(10),
        allowNull: false,
        defaultValue: 'id',
      },
      mode: {
        type: DataTypes.ENUM('CASUAL_TRANSLATE', 'FORMAL_TRANSLATE', 'CULTURE_BUDDY'),
        allowNull: false,
        defaultValue: 'CASUAL_TRANSLATE',
      },
    },
    {
      tableName: 'chat_sessions',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  ChatSession.associate = (models) => {
    ChatSession.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user',
    });
    ChatSession.hasMany(models.ChatMessage, {
      foreignKey: 'session_id',
      as: 'messages',
      onDelete: 'CASCADE',
    });
  };

  return ChatSession;
};
