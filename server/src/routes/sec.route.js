const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');
const buildCrudRouter = require('./crudRouter');
const createSecController = require('../controllers/sec.controller');

module.exports = (ctx) => {
  const controller = createSecController(ctx);
  const router = buildCrudRouter({
    controller,
    validators: {
      create: [body('name').trim().notEmpty().withMessage('name must be specified.')],
      update: [body('name').trim().notEmpty().withMessage('name must be specified.')],
    },
  });

  router.post(
    '/create-questions',
    body('socioeconomicclassificationid')
      .isUUID()
      .withMessage('socioeconomicclassificationid must be a valid id.'),
    body('questionId').isUUID().withMessage('questionId must be a valid id.'),
    body('operand').optional({ values: 'falsy' }).isInt().withMessage('operand must be an integer.'),
    validate,
    asyncHandler(controller.createQuestion),
  );
  router.get('/get-SecQuestion/:id', asyncHandler(controller.getSecQuestion));
  router.get('/get-SecQuestions/:secId', asyncHandler(controller.getSecQuestions));
  router.delete('/remove-question/:id', asyncHandler(controller.removeQuestion));

  return router;
};
