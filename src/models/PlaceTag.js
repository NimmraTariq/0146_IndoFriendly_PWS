'use strict';

module.exports = (sequelize, DataTypes) => {
  const PlaceTag = sequelize.define(
    'PlaceTag',
    {
      place_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
      },
      tag_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
      },
    },
    {
      tableName: 'place_tags',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: false,
      underscored: true,
    }
  );

  return PlaceTag;
};
