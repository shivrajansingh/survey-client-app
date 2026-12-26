const jwt = require('jsonwebtoken');
const apiResponses = require('../components/apiresponse');

function extractToken(req) {
  const header = req.headers.authorization || req.headers['x-access-token'];
  if (!header || typeof header !== 'string') {
    return null;
  }
  const value = header.trim();
  return value.toLowerCase().startsWith('bearer ') ? value.slice(7).trim() : value;
}

function createAuth(config) {
  const createToken = (user) => jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn },
  );

  const verifyToken = (token) => jwt.verify(token, config.jwtSecret);

  // Attaches the decoded token as `req.user`. Responds 401 when the token is
  // missing or invalid.
  const userAuth = (req, res, next) => {
    const token = extractToken(req);
    if (!token) {
      return apiResponses.unauthorizedResponse(
        res,
        'Authentication token is not supplied.',
      );
    }
    try {
      req.user = verifyToken(token);
      return next();
    } catch (err) {
      return apiResponses.unauthorizedResponse(
        res,
        'Authentication token is not valid.',
      );
    }
  };

  return { createToken, verifyToken, userAuth };
}

module.exports = { createAuth, extractToken };
