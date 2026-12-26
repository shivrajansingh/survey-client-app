const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'referral',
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
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    email: {
      type: DataTypes.STRING(400),
      allowNull: true,
    },
    phoneNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    referralStatus: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Invited',
    },
    referralMethod: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Manual',
    },
    referredUserId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    approvalDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    cancellationDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    approvedById: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    cancelledById: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'referrals',
  },
);
