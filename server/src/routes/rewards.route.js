const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const buildCrudRouter = require('./crudRouter');
const createRewardsController = require('../controllers/rewards.controller');

module.exports = (ctx) => {
  const controller = createRewardsController(ctx);
  const router = buildCrudRouter({
    controller,
    validators: {
      create: [
        body('userId').isUUID().withMessage('userId must be a valid id.'),
        body('points')
          .isInt({ min: 0 })
          .withMessage('points must be a non-negative integer.'),
      ],
    },
  });
  router.get('/getAllByUserId/:userId/:limit', asyncHandler(controller.getAllByUserId));
  return router;
};
