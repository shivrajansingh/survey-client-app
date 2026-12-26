const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'survey',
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
    company: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    client: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description_one: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description_two: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description_three: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    description_four: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    disclaimer: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    colorcode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    url: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    ceggPoints: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    publishDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    expiryDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    closeDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    userLimitCutoff: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    userLimitCommitted: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    surveyType: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Open',
    },
    pointAllocationType: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Manual',
    },
    surveyLength: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    companyLogo: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    outlierCutoffTime: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    costPerInterview: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 0,
    },
    minimumInterviewDuration: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    useUniqueLinks: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    ipUnique: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    isPaused: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    surveyUrlIdentifier: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    legacyId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'surveys',
  },
);
