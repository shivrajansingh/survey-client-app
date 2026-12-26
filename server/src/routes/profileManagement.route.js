const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const buildCrudRouter = require('./crudRouter');
const crudControllers = require('../controllers/crudControllers');
const createUsersController = require('../controllers/users.controller');

const nameRule = body('name').trim().notEmpty().withMessage('name must be specified.');

module.exports = (ctx) => {
  const router = buildCrudRouter({
    controller: crudControllers.profiles(ctx),
    validators: {
      create: [nameRule],
      update: [nameRule],
    },
  });

  // Read-only helper used by the panelist profile screens.
  const usersController = createUsersController(ctx);
  router.get('/getOneDetails/:id/:userId', asyncHandler(usersController.profileSectionDetails));

  return router;
};
