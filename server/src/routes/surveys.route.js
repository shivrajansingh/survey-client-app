const express = require('express');
const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');
const createSurveysController = require('../controllers/surveys.controller');

module.exports = (ctx) => {
  const router = express.Router();
  const controller = createSurveysController(ctx);

  router.post(
    '/create',
    body('name').trim().notEmpty().withMessage('name must be specified.'),
    validate,
    asyncHandler(controller.create),
  );
  router.put(
    '/update/:id',
    body('name').optional().trim().notEmpty().withMessage('name cannot be empty.'),
    validate,
    asyncHandler(controller.update),
  );
  router.get('/getAll', asyncHandler(controller.getAll));
  router.get('/getAll/:limit', asyncHandler(controller.getAll));
  router.get('/getOne/:id', asyncHandler(controller.getOne));
  router.delete('/delete/:id', asyncHandler(controller.remove));

  return router;
};
