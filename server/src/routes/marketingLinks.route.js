const { body } = require('express-validator');
const buildCrudRouter = require('./crudRouter');
const crudControllers = require('../controllers/crudControllers');

const nameRule = body('name').trim().notEmpty().withMessage('name must be specified.');

module.exports = (ctx) => buildCrudRouter({
  controller: crudControllers.marketingLinks(ctx),
  validators: {
    create: [nameRule, body('clicks').optional({ values: 'falsy' }).isInt().withMessage('clicks must be an integer.')],
    update: [nameRule],
  },
});
