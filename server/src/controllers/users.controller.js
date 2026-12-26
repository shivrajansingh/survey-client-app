const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const apiResponses = require('../components/apiresponse');
const {
  toText,
  toOptionalText,
  toInt,
  toBool,
  parseLimit,
  isUuid,
} = require('./helpers');

const BCRYPT_ROUNDS = 10;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

const BASIC_PROFILE_FIELDS = {
  firstName: toOptionalText,
  lastName: toOptionalText,
  gender: toOptionalText,
  mobile: toOptionalText,
  dateOfBirth: toOptionalText,
  referralSource: toOptionalText,
  addressLine1: toOptionalText,
  addressLine2: toOptionalText,
  country: toOptionalText,
  state: toOptionalText,
  city: toOptionalText,
  pinCode: toOptionalText,
  acceptTerms: (value) => toBool(value, false),
  imagePath: toOptionalText,
  registrationIp: toOptionalText,
};

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function hashPassword(password) {
  return bcrypt.hashSync(String(password), BCRYPT_ROUNDS);
}

module.exports = ({ db, config, mailer, auth }) => {
  const User = db.user;
  const BasicProfile = db.basicProfile;
  const Profiles = db.profiles;
  const Questions = db.questions;
  const Options = db.options;

  // Removes credential material before a user record is returned by the API.
  function toPublicUser(user) {
    const plain = user.toJSON ? user.toJSON() : { ...user };
    delete plain.passwordHash;
    delete plain.securityStamp;
    delete plain.resetToken;
    delete plain.resetTokenExpiry;
    return plain;
  }

  async function withProfiles(users) {
    const ids = users.map((user) => user.id);
    const profiles = ids.length > 0
      ? await BasicProfile.findAll({ where: { userId: ids } })
      : [];
    const byUserId = new Map(profiles.map((profile) => [profile.userId, profile.toJSON()]));
    return users.map((user) => {
      const profile = byUserId.get(user.id) || null;
      return {
        ...toPublicUser(user),
        basic_profile: profile,
        basicProfile: profile,
        profile,
        firstName: profile ? profile.firstName : null,
        lastName: profile ? profile.lastName : null,
      };
    });
  }

  async function registration(req, res) {
    const email = normalizeEmail(req.body.email);
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'Failed! email is already in use!');
    }
    const user = await User.create({
      email,
      username: email,
      passwordHash: hashPassword(req.body.password),
      phoneNumber: toOptionalText(req.body.phoneNumber),
      role: 'panelist',
      registerType: 'password',
      emailConfirmed: false,
      phoneNumberConfirmed: false,
      twoFactorEnabled: false,
      lockoutEnabled: false,
      accessFailedCount: 0,
      activeStatus: 0,
      signupIp: req.ip || null,
    });
    const verificationToken = crypto.randomBytes(24).toString('hex');
    await user.update({ securityStamp: verificationToken });
    await mailer.sendVerificationEmail(user.email, verificationToken);

    return apiResponses.successResponseWithData(res, 'User registered successfully!', {
      id: user.id,
      email: user.email,
      role: user.role,
      emailConfirmed: false,
      phoneNumberConfirmed: false,
      basicProfile: null,
    });
  }

  async function verifyEmail(req, res) {
    const email = normalizeEmail(req.query.email);
    const token = toText(req.query.token);
    if (!email || !token) {
      return apiResponses.validationErrorWithData(
        res,
        'email and token must be specified!',
      );
    }
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return apiResponses.validationErrorWithData(res, 'email and token must be valid!');
    }
    if (!user.emailConfirmed && user.securityStamp !== token) {
      return apiResponses.validationErrorWithData(res, 'email and token must be valid!');
    }
    if (!user.emailConfirmed) {
      await user.update({ emailConfirmed: true, securityStamp: null, activeStatus: 1 });
    }
    return apiResponses.successResponseWithData(res, 'Email verified successfully.', {
      verified: true,
      email: user.email,
    });
  }

  // Demo-mode mobile verification. Real OTP delivery needs an SMS provider,
  // which is outside the scope of this codebase; see README limitations.
  async function verifyMobile(req, res) {
    const userId = toText(req.body.userId);
    const user = isUuid(userId) ? await User.findOne({ where: { id: userId } }) : null;
    if (!user) {
      return apiResponses.validationErrorWithData(res, 'User not found.');
    }
    await user.update({ phoneNumberConfirmed: true });
    return apiResponses.successResponseWithData(res, 'Success!', {
      id: user.id,
      email: user.email,
      role: user.role,
      emailConfirmed: user.emailConfirmed,
      phoneNumberConfirmed: true,
      basicProfile: null,
    });
  }

  async function userLogin(req, res) {
    const registerType = toOptionalText(req.body.registerType) || 'password';
    if (registerType !== 'password') {
      return apiResponses.validationErrorWithData(
        res,
        'Unsupported registerType. Only "password" login is supported.',
      );
    }
    const email = normalizeEmail(req.body.email);
    const user = await User.findOne({ where: { email, registerType } });
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User Not found.');
    }
    if (!user.passwordHash || !bcrypt.compareSync(String(req.body.password), user.passwordHash)) {
      return apiResponses.unauthorizedResponse(res, 'Invalid Password!');
    }
    if (user.deletedAt) {
      return apiResponses.unauthorizedResponse(res, 'User not available');
    }
    const token = auth.createToken(user);
    const basicProfile = await BasicProfile.findOne({
      where: { userId: user.id, deletedAt: null },
    });
    return apiResponses.successResponseWithData(res, 'Successfully login', {
      id: user.id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      registerType: user.registerType,
      role: user.role,
      emailConfirmed: user.emailConfirmed,
      phoneNumberConfirmed: user.phoneNumberConfirmed,
      token,
      basicProfile: basicProfile ? basicProfile.toJSON() : null,
    });
  }

  // Creates or updates the panelist's basic profile. The response includes
  // `role`, which the frontend uses to choose the landing workspace.
  async function updateBasicProfile(req, res) {
    const { userId } = req.params;
    const user = isUuid(userId) ? await User.findOne({ where: { id: userId } }) : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const values = {};
    for (const [field, coerce] of Object.entries(BASIC_PROFILE_FIELDS)) {
      if (req.body && Object.prototype.hasOwnProperty.call(req.body, field)) {
        values[field] = coerce(req.body[field]);
      }
    }
    if (req.ip) {
      values.registrationIp = req.ip;
    }
    let profile = await BasicProfile.findOne({ where: { userId } });
    if (!profile) {
      profile = await BasicProfile.create({ ...values, userId, acceptTerms: Boolean(values.acceptTerms) });
    } else {
      await profile.update(values);
    }
    return apiResponses.successResponseWithData(res, 'Success Update', {
      ...profile.toJSON(),
      id: user.id,
      userId: user.id,
      role: user.role,
    });
  }

  async function getUser(req, res) {
    const user = isUuid(req.params.id) ? await User.findOne({ where: { id: req.params.id } }) : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const profile = await BasicProfile.findOne({ where: { userId: user.id } });
    const profileJson = profile ? profile.toJSON() : null;
    return apiResponses.successResponseWithData(res, 'success!', {
      profile: profileJson,
      basicProfile: profileJson,
      dataValues: toPublicUser(user),
      email: user.email,
      aboutme: '',
    });
  }

  async function usersList(req, res) {
    const users = await User.findAll({
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', await withProfiles(users));
  }

  // Panelist lists for the admin screens. Supported `type` values mirror the
  // dashboard tabs: registeredOnly, basicProfileOnly, bouncedOnly,
  // deleteRequestOnly, unsubscribedRequestOnly and all.
  async function listByType(req, res) {
    const limit = parseLimit(req.params.limit);
    const type = String(req.params.type || '').trim();
    const users = await User.findAll({ order: [['createdAt', 'DESC']] });
    const rows = await withProfiles(users);
    let filtered;
    switch (type) {
      case 'registeredOnly':
        filtered = rows.filter((row) => !row.basic_profile || row.phoneNumberConfirmed === false);
        break;
      case 'basicProfileOnly':
        filtered = rows.filter((row) => Boolean(row.basic_profile));
        break;
      case 'bouncedOnly':
        filtered = rows.filter((row) => Boolean(row.bounced));
        break;
      case 'deleteRequestOnly':
        filtered = rows.filter((row) => Boolean(row.deleteRequestDate));
        break;
      case 'unsubscribedRequestOnly':
        filtered = rows.filter((row) => Boolean(row.unsubscribeDate));
        break;
      case 'all':
        filtered = rows;
        break;
      default:
        return apiResponses.validationErrorWithData(res, `Unknown panelist list type "${type}".`);
    }
    return apiResponses.successResponseWithData(res, 'success!', filtered.slice(0, limit));
  }

  async function allPanelists(req, res) {
    const users = await User.findAll({ order: [['createdAt', 'DESC']] });
    const rows = await withProfiles(users);
    return apiResponses.successResponseWithData(res, 'success!', rows.slice(0, parseLimit(req.params.limit)));
  }

  // Self-service password change sends `currentPassword` + `newPassword`. The
  // admin panel sends only `password` (reset) and is accepted as well.
  async function changePassword(req, res) {
    const body = req.body || {};
    const userId = toText(body.userId);
    const user = isUuid(userId) ? await User.findOne({ where: { id: userId } }) : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const newPassword = toOptionalText(body.newPassword) || toOptionalText(body.password);
    if (!newPassword) {
      return apiResponses.validationErrorWithData(res, 'A new password must be specified.');
    }
    if (body.currentPassword !== undefined && body.currentPassword !== null && body.currentPassword !== '') {
      const matches = Boolean(user.passwordHash)
        && bcrypt.compareSync(String(body.currentPassword), user.passwordHash);
      if (!matches) {
        return apiResponses.validationErrorWithData(res, 'Current password is incorrect.');
      }
    }
    await user.update({ passwordHash: hashPassword(newPassword) });
    return apiResponses.successResponseWithData(res, 'Password changed successfully.', {});
  }

  async function userPasswordReset(req, res) {
    const email = normalizeEmail(req.body.email);
    const user = email ? await User.findOne({ where: { email } }) : null;
    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      await user.update({
        resetToken: token,
        resetTokenExpiry: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      });
      await mailer.sendPasswordResetEmail(user.email, token);
    }
    return apiResponses.successResponseWithData(
      res,
      'If an account exists for that email, a password reset link has been sent.',
      {},
    );
  }

  async function updateNewPassword(req, res) {
    const token = toText(req.params.token);
    const password = toOptionalText(req.body && req.body.password);
    if (!token || !password) {
      return apiResponses.validationErrorWithData(res, 'Token and new password must be specified.');
    }
    const user = await User.findOne({
      where: {
        resetToken: token,
        resetTokenExpiry: { [Op.gt]: new Date() },
      },
    });
    if (!user) {
      return apiResponses.validationErrorWithData(
        res,
        'Password reset token is invalid or has expired.',
      );
    }
    await user.update({
      passwordHash: hashPassword(password),
      resetToken: null,
      resetTokenExpiry: null,
    });
    return apiResponses.successResponseWithData(res, 'Success', { email: user.email });
  }

  async function unsubscribeUser(req, res) {
    const user = isUuid(req.params.userId)
      ? await User.findOne({ where: { id: req.params.userId } })
      : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const unsubscribeDate = user.unsubscribeDate ? null : new Date();
    await user.update({ unsubscribeDate, unsubscribeRequestDate: unsubscribeDate });
    return apiResponses.successResponseWithData(res, 'Success', { unsubscribeDate });
  }

  async function permanentlyDelete(req, res) {
    const user = isUuid(req.params.userId)
      ? await User.findOne({ where: { id: req.params.userId } })
      : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const now = new Date();
    await user.update({ deletedAt: now, deleteConfirmDate: now, activeStatus: 0 });
    return apiResponses.successResponse(res, 'Success');
  }

  async function deleteActions(req, res) {
    const user = isUuid(req.params.userId)
      ? await User.findOne({ where: { id: req.params.userId } })
      : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const action = String(req.params.action || '').toLowerCase();
    const now = new Date();
    if (action.includes('accept') || action.includes('approve')) {
      await user.update({ deleteConfirmDate: now, deletedAt: now, activeStatus: 0 });
    } else if (action.includes('reject')) {
      await user.update({ deleteRequestDate: null, deletedAt: null });
    } else {
      return apiResponses.validationErrorWithData(res, 'Unknown delete action.');
    }
    const [row] = await withProfiles([await User.findByPk(user.id)]);
    return apiResponses.successResponseWithData(res, 'Success', row);
  }

  async function uploadProfileImage(req, res) {
    const files = req.files || {};
    const file = (files.image && files.image[0]) || (files.myfile && files.myfile[0]);
    if (!file) {
      return apiResponses.validationErrorWithData(res, 'An image file must be uploaded.');
    }
    const userId = toOptionalText(req.body && req.body.userId);
    const user = isUuid(userId) ? await User.findOne({ where: { id: userId } }) : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const imagePath = `Images/${file.filename}`;
    const profile = await BasicProfile.findOne({ where: { userId: user.id } });
    if (profile) {
      await profile.update({ imagePath });
    } else {
      await BasicProfile.create({ userId: user.id, imagePath, acceptTerms: false });
    }
    return apiResponses.successResponseWithData(res, 'Profile image uploaded', { imagePath });
  }

  // Read-only profile summary used by the panelist account screens. Response
  // persistence is not part of the original backend schema, so per-section
  // completion is reported as 0%.
  async function respondentProfileOverview(req, res) {
    const userId = req.params.userId;
    const user = isUuid(userId) ? await User.findOne({ where: { id: userId } }) : null;
    if (!user) {
      return apiResponses.notFoundResponse(res, 'User not found.');
    }
    const profile = await BasicProfile.findOne({ where: { userId: user.id } });
    const sections = await Profiles.findAll({
      where: { deletedAt: null },
      order: [['displayOrder', 'ASC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', {
      overallAttemptedPercentage: 0,
      result: sections.map((section) => ({
        id: section.id,
        name: section.name,
        attemptedPercentage: 0,
      })),
      basicProfile: profile
        ? { ...profile.toJSON(), email: user.email, phoneNumber: user.phoneNumber }
        : { userId: user.id, email: user.email, phoneNumber: user.phoneNumber },
      users: {
        userId: user.id,
        unsubscribeDate: user.unsubscribeDate,
        deleteRequestDate: user.deleteRequestDate,
        deleteConfirmDate: user.deleteConfirmDate,
      },
    });
  }

  // Returns a profile section with its questions and options. Saved responses
  // are not stored by this backend (see README limitations).
  async function profileSectionDetails(req, res) {
    const section = isUuid(req.params.id)
      ? await Profiles.findOne({ where: { id: req.params.id, deletedAt: null } })
      : null;
    if (!section) {
      return apiResponses.notFoundResponse(res, 'Profile section not found.');
    }
    const questions = await Questions.findAll({
      where: { profileId: section.id, deletedAt: null },
      order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']],
      include: [{ model: Options, as: 'options', where: { deletedAt: null }, required: false }],
    });
    return apiResponses.successResponseWithData(res, 'success!', {
      id: section.id,
      name: section.name,
      description: section.description,
      displayOrder: toInt(section.displayOrder, 0),
      questions: questions.map((question) => ({
        ...question.toJSON(),
        options: (question.options || []).sort((a, b) => a.displayOrder - b.displayOrder),
      })),
      response: {},
    });
  }

  return {
    registration,
    verifyEmail,
    verifyMobile,
    userLogin,
    updateBasicProfile,
    getUser,
    usersList,
    listByType,
    allPanelists,
    changePassword,
    userPasswordReset,
    updateNewPassword,
    unsubscribeUser,
    permanentlyDelete,
    deleteActions,
    uploadProfileImage,
    respondentProfileOverview,
    profileSectionDetails,
  };
};
