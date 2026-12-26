const apiResponses = require('../components/apiresponse');

function createDuplicateCheckers({ db }) {
  const User = db.user;

  async function checkDuplicateEmail(req, res, next) {
    const email = String(req.body.email || '').trim().toLowerCase();
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'Failed! email is already in use!');
    }
    req.body.email = email;
    return next();
  }

  async function checkDuplicatePhone(req, res, next) {
    const phoneNumber = String(req.body.phoneNumber || '').trim();
    if (phoneNumber) {
      const existing = await User.findOne({ where: { phoneNumber } });
      if (existing) {
        return apiResponses.validationErrorWithData(
          res,
          'Failed! phone number is already in use!',
        );
      }
    }
    return next();
  }

  return { checkDuplicateEmail, checkDuplicatePhone };
}

module.exports = { createDuplicateCheckers };
