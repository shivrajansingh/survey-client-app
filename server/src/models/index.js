const { Sequelize } = require('sequelize');

function initModels(sequelize) {
  const db = { Sequelize, sequelize };

  db.user = require('./users.model')(sequelize);
  db.basicProfile = require('./basicProfile.model')(sequelize);
  db.redemptionMode = require('./redemptionMode.model')(sequelize);
  db.redemptionRequest = require('./RedemptionRequests.model')(sequelize);
  db.countries = require('./countries.model')(sequelize);
  db.states = require('./states.model')(sequelize);
  db.city = require('./city.model')(sequelize);
  db.rewards = require('./Rewards.model')(sequelize);
  db.referrals = require('./Referral.model')(sequelize);
  db.partners = require('./Partners.model')(sequelize);
  db.labels = require('./Labels.model')(sequelize);
  db.marketingLinks = require('./MarketingLinks.model')(sequelize);
  db.sec = require('./Sec.model')(sequelize);
  db.profiles = require('./ProfileManagement.model')(sequelize);
  db.questions = require('./Questions.model')(sequelize);
  db.options = require('./Options.model')(sequelize);
  db.secQuestions = require('./SecQuestions.model')(sequelize);
  db.surveys = require('./surveys.models')(sequelize);
  db.blacklistedSurveys = require('./blackListedSurveys.model')(sequelize);

  // A survey can blacklist (exclude panelists from) another survey. The alias
  // matches the `surveyblacklistentity` property the frontend reads.
  db.surveys.hasOne(db.blacklistedSurveys, {
    foreignKey: 'surveyId',
    as: 'surveyblacklistentity',
  });

  // Profile questions can be loaded together with their answer options.
  db.questions.hasMany(db.options, {
    foreignKey: 'questionId',
    as: 'options',
  });

  return db;
}

module.exports = { initModels };
