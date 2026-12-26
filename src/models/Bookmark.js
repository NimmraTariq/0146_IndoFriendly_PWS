'use strict';

module.exports = (sequelize, DataTypes) => {
  const Bookmark = sequelize.define(
    'Bookmark',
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
      place_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      note: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
    },
    {
      tableName: 'bookmarks',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
      indexes: [
        {
          unique: true,
          fields: ['user_id', 'place_id'],
          name: 'uq_bookmarks_user_place',
        },
      ],
    }
  );

  Bookmark.associate = (models) => {
    Bookmark.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user',
    });
    Bookmark.belongsTo(models.Place, {
      foreignKey: 'place_id',
      as: 'place',
    });
  };

  return Bookmark;
};
