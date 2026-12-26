const apiResponses = require('../components/apiresponse');

function notFoundHandler(req, res) {
  return apiResponses.notFoundResponse(
    res,
    `Endpoint not found (${req.method} ${req.path}).`,
  );
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  if (err && err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Uploaded file is too large.'
      : `Upload error: ${err.message}`;
    return apiResponses.validationErrorWithData(res, message);
  }
  if (err && err.name === 'Error' && err.expose && err.status === 400) {
    return apiResponses.validationErrorWithData(res, err.message);
  }
  if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
    return apiResponses.validationErrorWithData(
      res,
      'Request body must be valid JSON.',
    );
  }
  if (err && err.type === 'entity.too.large') {
    return apiResponses.validationErrorWithData(res, 'Request body is too large.');
  }
  console.error(
    `[error] ${req.method} ${req.originalUrl}:`,
    err && err.stack ? err.stack : err,
  );
  return apiResponses.errorResponse(res, 'Internal server error');
}

module.exports = { notFoundHandler, errorHandler };
