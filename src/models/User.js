'use strict';

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(191),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('ADMIN', 'STUDENT'),
        allowNull: false,
        defaultValue: 'STUDENT',
      },
      home_country: {
        type: DataTypes.STRING(80),
        allowNull: true,
      },
      avatar_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
    },
    {
      tableName: 'users',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  User.associate = (models) => {
    User.hasMany(models.AuthToken, {
      foreignKey: 'user_id',
      as: 'authTokens',
      onDelete: 'CASCADE',
    });
    User.hasMany(models.Place, {
      foreignKey: 'created_by',
      as: 'createdPlaces',
      onDelete: 'RESTRICT',
    });
    User.hasMany(models.AiExplanation, {
      foreignKey: 'user_id',
      as: 'aiExplanations',
      onDelete: 'CASCADE',
    });
    User.hasMany(models.ChatSession, {
      foreignKey: 'user_id',
      as: 'chatSessions',
      onDelete: 'CASCADE',
    });
    User.hasMany(models.Bookmark, {
      foreignKey: 'user_id',
      as: 'bookmarks',
      onDelete: 'CASCADE',
    });
    User.hasMany(models.MediaFile, {
      foreignKey: 'uploaded_by',
      as: 'uploadedMedia',
      onDelete: 'CASCADE',
    });
  };

  return User;
};
