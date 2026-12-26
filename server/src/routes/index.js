const express = require('express');

// Mounts every resource router under /api/v1. Paths mirror the original
// backend (for example /api/v1/auth/user/login, /api/v1/country/getAll/100).
module.exports = (ctx) => {
  const router = express.Router();

  router.use('/auth/user', require('./auth.route')(ctx));
  router.use('/country', require('./countries.route')(ctx));
  router.use('/redemption', require('./redemption.route')(ctx));
  router.use('/redemptionRequest', require('./redemptionRequest.route')(ctx));
  router.use('/rewards', require('./rewards.route')(ctx));
  router.use('/referrals', require('./referrals.route')(ctx));
  router.use('/partners', require('./partners.route')(ctx));
  router.use('/labels', require('./labels.route')(ctx));
  router.use('/marketingLinks', require('./marketingLinks.route')(ctx));
  router.use('/sec', require('./sec.route')(ctx));
  router.use('/profileManagement', require('./profileManagement.route')(ctx));
  router.use('/questions', require('./questions.route')(ctx));
  router.use('/options', require('./options.route')(ctx));
  router.use('/surveys', require('./surveys.route')(ctx));

  return router;
};
