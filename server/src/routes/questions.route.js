const express = require('express');
const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');
const createQuestionsController = require('../controllers/questions.controller');

module.exports = (ctx) => {
  const router = express.Router();
  const controller = createQuestionsController(ctx);

  router.post(
    '/create',
    body('text').trim().notEmpty().withMessage('text must be specified.'),
    body('options').optional().isArray().withMessage('options must be an array.'),
    validate,
    asyncHandler(controller.create),
  );
  router.put(
    '/update/:id',
    body('options').optional().isArray().withMessage('options must be an array.'),
    validate,
    asyncHandler(controller.update),
  );
  router.get('/getAll/:profileId/:limit', asyncHandler(controller.getAll));
  router.get('/getOne/:id', asyncHandler(controller.getOne));
  router.get('/getQuestionOptions/:id', asyncHandler(controller.getQuestionOptions));
  router.delete('/delete/:id', asyncHandler(controller.remove));

  return router;
};
