const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'user',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(256),
      allowNull: false,
    },
    username: {
      type: DataTypes.STRING(256),
      allowNull: true,
    },
    phoneNumber: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    registerType: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'password',
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'panelist',
    },
    emailConfirmed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    phoneNumberConfirmed: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    twoFactorEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    lockoutEnabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    lockoutEndDateUtc: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    accessFailedCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    securityStamp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    resetToken: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    resetTokenExpiry: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    activeStatus: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    signupIp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    unsubscribeDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    unsubscribeRequestDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deleteRequestDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deleteConfirmDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    bounced: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'users',
  },
);
