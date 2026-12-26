const { body } = require('express-validator');
const buildCrudRouter = require('./crudRouter');
const crudControllers = require('../controllers/crudControllers');

const nameRule = body('name').trim().notEmpty().withMessage('name must be specified.');
const minimumPointsRule = body('minimumPoints')
  .optional({ values: 'falsy' })
  .isInt({ min: 0 })
  .withMessage('minimumPoints must be a non-negative integer.');

module.exports = (ctx) => buildCrudRouter({
  controller: crudControllers.redemptionModes(ctx),
  validators: {
    create: [nameRule, minimumPointsRule],
    update: [nameRule, minimumPointsRule],
  },
});
