const { DataTypes } = require('sequelize');

module.exports = (sequelize) => sequelize.define(
  'surveyblacklistentity',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      primaryKey: true,
    },
    surveyId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    blacklistSurveyId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: 'survey_blacklist_entities',
  },
);
