const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'reward',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    rewardDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    points: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    rewardType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    rewardStatus: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Pending',
    },
    surveyId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    referralId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    revokeDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    revokedById: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    grantedById: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'rewards',
  },
);
