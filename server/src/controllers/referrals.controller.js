const apiResponses = require('../components/apiresponse');
const { toText, toOptionalText, toDate, parseLimit, isUuid } = require('./helpers');

module.exports = ({ db }) => {
  const Referrals = db.referrals;

  function referralValues(body, defaults = {}) {
    return {
      userId: toText(body.userId) || defaults.userId || null,
      name: toOptionalText(body.name),
      email: toOptionalText(body.email),
      phoneNumber: toOptionalText(body.phoneNumber),
      referralStatus: toOptionalText(body.referralStatus) || defaults.referralStatus || 'Invited',
      referralMethod: toOptionalText(body.referralMethod) || defaults.referralMethod || 'Manual',
      referredUserId: toOptionalText(body.referredUserId),
    };
  }

  async function create(req, res) {
    const values = referralValues(req.body || {});
    if (!isUuid(values.userId)) {
      return apiResponses.validationErrorWithData(res, 'A valid userId must be specified.');
    }
    const referral = await Referrals.create(values);
    return apiResponses.successResponseWithData(res, 'Success!', referral);
  }

  // Accepts either `{ users: [...] }` (as produced by the bulk-import screen)
  // or a bare array of referral rows.
  async function bulkCreateReferrals(req, res) {
    const body = req.body;
    let rows = [];
    if (Array.isArray(body)) {
      rows = body;
    } else if (body && Array.isArray(body.users)) {
      rows = body.users;
    } else if (body && Array.isArray(body.referrals)) {
      rows = body.referrals;
    }
    if (rows.length === 0) {
      return apiResponses.validationErrorWithData(res, 'No referrals were provided.');
    }
    const values = [];
    for (const row of rows) {
      const item = referralValues(row || {}, { referralMethod: 'File' });
      if (!isUuid(item.userId) || (!item.name && !item.email)) {
        continue;
      }
      values.push(item);
    }
    if (values.length === 0) {
      return apiResponses.validationErrorWithData(
        res,
        'No valid referrals were provided. Each row needs a valid userId and a name or email.',
      );
    }
    const created = await Referrals.bulkCreate(values);
    return apiResponses.successResponseWithData(res, 'Success!', created);
  }

  async function update(req, res) {
    const referral = await Referrals.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!referral) {
      return apiResponses.notFoundResponse(res, 'Referral not found.');
    }
    const body = req.body || {};
    const values = {};
    if (body.name !== undefined) values.name = toOptionalText(body.name);
    if (body.email !== undefined) values.email = toOptionalText(body.email);
    if (body.phoneNumber !== undefined) values.phoneNumber = toOptionalText(body.phoneNumber);
    if (body.referralStatus !== undefined) values.referralStatus = toOptionalText(body.referralStatus) || referral.referralStatus;
    if (body.referralMethod !== undefined) values.referralMethod = toOptionalText(body.referralMethod) || referral.referralMethod;
    if (body.referredUserId !== undefined) values.referredUserId = toOptionalText(body.referredUserId);
    if (body.approvalDate !== undefined) values.approvalDate = toDate(body.approvalDate);
    if (body.cancellationDate !== undefined) values.cancellationDate = toDate(body.cancellationDate);
    if (body.approvedById !== undefined) values.approvedById = toOptionalText(body.approvedById);
    if (body.cancelledById !== undefined) values.cancelledById = toOptionalText(body.cancelledById);
    await referral.update(values);
    return apiResponses.successResponseWithData(res, 'Success Update', referral);
  }

  async function getAll(req, res) {
    const rows = await Referrals.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getOne(req, res) {
    const referral = await Referrals.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!referral) {
      return apiResponses.notFoundResponse(res, 'Referral not found.');
    }
    return apiResponses.successResponseWithData(res, 'success!', referral);
  }

  async function getAllUserReferrals(req, res) {
    const rows = await Referrals.findAll({
      where: { userId: req.params.userId, deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function remove(req, res) {
    const referral = await Referrals.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!referral) {
      return apiResponses.notFoundResponse(res, 'Referral not found.');
    }
    await referral.update({ deletedAt: new Date() });
    return apiResponses.successResponse(res, 'Success');
  }

  return {
    create,
    bulkCreateReferrals,
    update,
    getAll,
    getOne,
    getAllUserReferrals,
    remove,
  };
};
