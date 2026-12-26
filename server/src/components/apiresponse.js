// Standard response envelope shared by every endpoint:
//   success -> { status: 1, message, data }
//   failure -> { status: 0, message, data? }

exports.successResponse = function successResponse(res, msg) {
  return res.status(200).json({ status: 1, message: msg });
};

exports.successResponseWithData = function successResponseWithData(res, msg, data) {
  return res.status(200).json({ status: 1, message: msg, data });
};

exports.errorResponse = function errorResponse(res, msg) {
  return res.status(500).json({ status: 0, message: msg || 'Internal server error' });
};

exports.notFoundResponse = function notFoundResponse(res, msg) {
  return res.status(404).json({ status: 0, message: msg });
};

exports.validationErrorWithData = function validationErrorWithData(res, msg, data) {
  return res.status(400).json({ status: 0, message: msg, data });
};

exports.unauthorizedResponse = function unauthorizedResponse(res, msg) {
  return res.status(401).json({ status: 0, message: msg, data: '' });
};

exports.forbiddenResponse = function forbiddenResponse(res, msg) {
  return res.status(403).json({ status: 0, message: msg });
};
