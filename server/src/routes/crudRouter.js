const express = require('express');
const asyncHandler = require('../components/asyncHandler');
const validate = require('../middleware/validate');

// Builds a router with the standard CRUD endpoints:
//   POST   /create
//   PUT    /update/:id
//   GET    /getAll  and  GET /getAll/:limit
//   GET    /getOne/:id
//   DELETE /delete/:id
function buildCrudRouter({ controller, validators = {} }) {
  const router = express.Router();
  router.post(
    '/create',
    ...(validators.create || []),
    validate,
    asyncHandler(controller.create),
  );
  router.put(
    '/update/:id',
    ...(validators.update || []),
    validate,
    asyncHandler(controller.update),
  );
  router.get('/getAll', asyncHandler(controller.getAll));
  router.get('/getAll/:limit', asyncHandler(controller.getAll));
  router.get('/getOne/:id', asyncHandler(controller.getOne));
  router.delete('/delete/:id', asyncHandler(controller.remove));
  return router;
}

module.exports = buildCrudRouter;
