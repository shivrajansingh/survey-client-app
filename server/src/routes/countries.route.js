const express = require('express');
const { body } = require('express-validator');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');
const createCountriesController = require('../controllers/countries.controller');

module.exports = (ctx) => {
  const router = express.Router();
  const controller = createCountriesController(ctx);

  router.post(
    '/create',
    body('name').trim().notEmpty().withMessage('name must be specified.'),
    validate,
    asyncHandler(controller.create),
  );
  router.put(
    '/update/:id',
    body('name').trim().notEmpty().withMessage('name must be specified.'),
    validate,
    asyncHandler(controller.update),
  );
  router.get('/getAll', asyncHandler(controller.getAll));
  router.get('/getAll/:limit', asyncHandler(controller.getAll));
  router.get('/getOne/:id', asyncHandler(controller.getOne));
  router.delete('/delete/:id', asyncHandler(controller.remove));

  router.post(
    '/createState',
    body('name').trim().notEmpty().withMessage('name must be specified.'),
    body('countryId').isUUID().withMessage('countryId must be a valid id.'),
    validate,
    asyncHandler(controller.createState),
  );
  router.post(
    '/createCity',
    body('name').trim().notEmpty().withMessage('name must be specified.'),
    body('stateId').isUUID().withMessage('stateId must be a valid id.'),
    body('tier').optional({ values: 'falsy' }).isInt().withMessage('tier must be an integer.'),
    validate,
    asyncHandler(controller.createCity),
  );
  router.get('/getAllStates', asyncHandler(controller.getAllStates));
  router.get('/getAllStates/:limit', asyncHandler(controller.getAllStates));
  router.get('/getAllStatesByCountryId/:countryId/:limit', asyncHandler(controller.getAllStatesByCountryId));
  router.get('/getAllCities', asyncHandler(controller.getAllCities));
  router.get('/getAllCities/:limit', asyncHandler(controller.getAllCities));
  router.get('/getAllCitiesByStateId/:stateId/:limit', asyncHandler(controller.getAllCitiesByStateId));

  return router;
};
