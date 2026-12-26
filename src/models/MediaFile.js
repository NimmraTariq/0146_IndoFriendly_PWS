'use strict';

module.exports = (sequelize, DataTypes) => {
  const MediaFile = sequelize.define(
    'MediaFile',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      uploaded_by: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      place_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      original_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      stored_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      mime_type: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      size_bytes: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      storage_path: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
      public_url: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      caption: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: 'media_files',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  MediaFile.associate = (models) => {
    MediaFile.belongsTo(models.User, {
      foreignKey: 'uploaded_by',
      as: 'uploader',
    });
    MediaFile.belongsTo(models.Place, {
      foreignKey: 'place_id',
      as: 'place',
    });
  };

  return MediaFile;
};
