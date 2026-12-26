const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');
const buildCrudRouter = require('./crudRouter');
const createRedemptionRequestsController = require('../controllers/redemptionRequests.controller');

module.exports = (ctx) => {
  const controller = createRedemptionRequestsController(ctx);
  const router = buildCrudRouter({
    controller,
    validators: {
      create: [
        body('userId').isUUID().withMessage('userId must be a valid id.'),
        body('redemptionModeId').isUUID().withMessage('redemptionModeId must be a valid id.'),
        body('pointsRequested')
          .optional({ values: 'falsy' })
          .isInt({ min: 0 })
          .withMessage('pointsRequested must be a non-negative integer.'),
      ],
    },
  });
  router.post(
    '/approveRequest',
    body('id').isUUID().withMessage('id must be a valid redemption request id.'),
    validate,
    asyncHandler(controller.approveRequest),
  );
  router.post(
    '/rejectRequest',
    body('id').isUUID().withMessage('id must be a valid redemption request id.'),
    validate,
    asyncHandler(controller.rejectRequest),
  );
  router.get('/getAllByUserId/:userId/:limit', asyncHandler(controller.getAllByUserId));
  return router;
};
