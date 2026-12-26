'use strict';

module.exports = (sequelize, DataTypes) => {
  const Category = sequelize.define(
    'Category',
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
        unique: true,
      },
      group_type: {
        type: DataTypes.ENUM('GROCERY', 'CLOTHING', 'RESTAURANT'),
        allowNull: false,
      },
      description: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
    },
    {
      tableName: 'categories',
      timestamps: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
      underscored: true,
    }
  );

  Category.associate = (models) => {
    Category.hasMany(models.Place, {
      foreignKey: 'category_id',
      as: 'places',
      onDelete: 'RESTRICT',
    });
  };

  return Category;
};
