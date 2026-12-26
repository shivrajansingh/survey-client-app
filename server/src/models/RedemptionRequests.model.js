const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'redemption_request',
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
    redemptionModeId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    redemptionModeTitle: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    requestDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    pointsRequested: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    pointsRedeemed: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    redemptionRequestStatus: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Pending',
    },
    notes: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    adminNotes: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    redemptionDate: {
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
    tableName: 'redemption_requests',
  },
);
