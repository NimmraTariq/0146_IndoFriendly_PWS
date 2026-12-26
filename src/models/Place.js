'use strict';

module.exports = (sequelize, DataTypes) => {
  const Place = sequelize.define(
    'Place',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      area: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      price_level: {
        type: DataTypes.ENUM('BUDGET', 'MODERATE', 'PREMIUM'),
        allowNull: false,
      },
      country_or_cuisine: {
        type: DataTypes.STRING(80),
        allowNull: true,
      },
      taste_tag: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      opening_hours: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      contact_info: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
    },
    {
      tableName: 'places',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  Place.associate = (models) => {
    Place.belongsTo(models.Category, {
      foreignKey: 'category_id',
      as: 'category',
    });
    Place.belongsTo(models.User, {
      foreignKey: 'created_by',
      as: 'creator',
    });
    Place.belongsToMany(models.Tag, {
      through: models.PlaceTag,
      foreignKey: 'place_id',
      otherKey: 'tag_id',
      as: 'tags',
    });
    Place.hasMany(models.Bookmark, {
      foreignKey: 'place_id',
      as: 'bookmarks',
      onDelete: 'CASCADE',
    });
    Place.hasMany(models.MediaFile, {
      foreignKey: 'place_id',
      as: 'mediaFiles',
      onDelete: 'SET NULL',
    });
  };

  return Place;
};
