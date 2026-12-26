const { body } = require('express-validator');
const buildCrudRouter = require('./crudRouter');
const crudControllers = require('../controllers/crudControllers');

module.exports = (ctx) => buildCrudRouter({
  controller: crudControllers.options(ctx),
  validators: {
    create: [
      body('questionId').isUUID().withMessage('questionId must be a valid id.'),
      body('value').trim().notEmpty().withMessage('value must be specified.'),
    ],
  },
});
