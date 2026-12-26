const express = require('express');
const { body, param } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');
const { createDuplicateCheckers } = require('../middleware/duplicateCheck');
const createUsersController = require('../controllers/users.controller');

module.exports = (ctx) => {
  const router = express.Router();
  const controller = createUsersController(ctx);
  const { checkDuplicateEmail, checkDuplicatePhone } = createDuplicateCheckers(ctx);
  const { upload } = ctx;

  router.post(
    '/signup',
    body('email').trim().isEmail().withMessage('Email must be a valid email address.'),
    body('password')
      .isString()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
    body('phoneNumber').trim().notEmpty().withMessage('Phone number must be specified.'),
    validate,
    asyncHandler(checkDuplicateEmail),
    asyncHandler(checkDuplicatePhone),
    asyncHandler(controller.registration),
  );

  router.post(
    '/login',
    body('email').trim().isEmail().withMessage('Email must be a valid email address.'),
    body('password').isString().notEmpty().withMessage('Password must be specified.'),
    body('registerType').optional({ values: 'falsy' }).isString(),
    validate,
    asyncHandler(controller.userLogin),
  );

  router.post(
    '/verify-mobile',
    body('userId').isUUID().withMessage('userId must be a valid id.'),
    validate,
    asyncHandler(controller.verifyMobile),
  );

  router.get('/verify-email', asyncHandler(controller.verifyEmail));

  router.post(
    '/reset-password',
    body('email').trim().isEmail().withMessage('Email must be a valid email address.'),
    validate,
    asyncHandler(controller.userPasswordReset),
  );

  router.post(
    '/Updatenew-password/:token',
    body('password')
      .isString()
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters long.'),
    validate,
    asyncHandler(controller.updateNewPassword),
  );

  router.post(
    '/change-password',
    body('userId').isUUID().withMessage('userId must be a valid id.'),
    body('currentPassword').optional({ values: 'falsy' }).isString(),
    validate,
    asyncHandler(controller.changePassword),
  );

  router.put(
    '/update-basic-profile/:userId',
    param('userId').isUUID().withMessage('userId must be a valid id.'),
    validate,
    asyncHandler(controller.updateBasicProfile),
  );

  router.post(
    '/uploadProfile',
    upload.fields([
      { name: 'image', maxCount: 1 },
      { name: 'myfile', maxCount: 10 },
    ]),
    asyncHandler(controller.uploadProfileImage),
  );

  router.get('/get-user/:id', asyncHandler(controller.getUser));
  router.get('/users/:limit', asyncHandler(controller.usersList));
  router.get('/list/:limit/:type', asyncHandler(controller.listByType));
  router.post('/allPanelist/:limit', asyncHandler(controller.allPanelists));
  router.post('/unSubscribeUser/:userId', asyncHandler(controller.unsubscribeUser));
  router.post('/permanentlyDelete/:userId/:type', asyncHandler(controller.permanentlyDelete));
  router.put('/deleteActions/:userId/:action', asyncHandler(controller.deleteActions));
  router.get('/respondentProfileOverview/:userId', asyncHandler(controller.respondentProfileOverview));

  return router;
};
