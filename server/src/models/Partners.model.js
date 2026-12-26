const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'partner',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    successUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    overQuotaUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    disqualifiedUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    badTerminatedUrl: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'partners',
  },
);
