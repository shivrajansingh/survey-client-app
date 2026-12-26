const { validationResult } = require('express-validator');
const apiResponses = require('../components/apiresponse');

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((error) => ({
      field: error.path,
      message: error.msg,
    }));
    return apiResponses.validationErrorWithData(
      res,
      'Please enter valid parameters.',
      details,
    );
  }
  return next();
}

module.exports = validate;
