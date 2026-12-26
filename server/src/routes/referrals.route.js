const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');
const buildCrudRouter = require('./crudRouter');
const createReferralsController = require('../controllers/referrals.controller');

module.exports = (ctx) => {
  const controller = createReferralsController(ctx);
  const router = buildCrudRouter({
    controller,
    validators: {
      create: [
        body('userId').isUUID().withMessage('userId must be a valid id.'),
        body('email')
          .optional({ values: 'falsy' })
          .trim()
          .isEmail()
          .withMessage('email must be a valid email address.'),
      ],
    },
  });
  router.post('/bulkCreateReferrals', validate, asyncHandler(controller.bulkCreateReferrals));
  router.get('/getAllUserReferrals/:userId/:limit', asyncHandler(controller.getAllUserReferrals));
  return router;
};
