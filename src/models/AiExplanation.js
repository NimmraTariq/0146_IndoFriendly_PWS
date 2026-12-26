'use strict';

module.exports = (sequelize, DataTypes) => {
  const AiExplanation = sequelize.define(
    'AiExplanation',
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
      topic: {
        type: DataTypes.ENUM('TRANSLATION', 'CULTURE'),
        allowNull: false,
      },
      question: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
      answer: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      personal_note: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
    },
    {
      tableName: 'ai_explanations',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  AiExplanation.associate = (models) => {
    AiExplanation.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user',
    });
  };

  return AiExplanation;
};
