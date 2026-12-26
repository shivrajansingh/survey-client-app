const apiResponses = require('../components/apiresponse');
const { toText, toOptionalText, toInt, toDate, parseLimit, isUuid } = require('./helpers');

const REDEEMED_STATUSES = ['Redeemed', 'Approved'];

module.exports = ({ db }) => {
  const RedemptionRequests = db.redemptionRequest;
  const RedemptionModes = db.redemptionMode;
  const Rewards = db.rewards;
  const Users = db.user;
  const BasicProfile = db.basicProfile;

  // Adds contact details (`user` and `requestedUser`) to redemption requests so
  // the admin review screen can show who asked for the redemption.
  async function views(rows) {
    const plainRows = rows.map((row) => row.toJSON());
    const userIds = [...new Set(plainRows.map((row) => row.userId).filter(Boolean))];
    const users = userIds.length > 0 ? await Users.findAll({ where: { id: userIds } }) : [];
    const profiles = userIds.length > 0
      ? await BasicProfile.findAll({ where: { userId: userIds } })
      : [];
    const userById = new Map(users.map((user) => [user.id, user.toJSON()]));
    const profileByUserId = new Map(profiles.map((profile) => [profile.userId, profile.toJSON()]));
    return plainRows.map((row) => {
      const user = userById.get(row.userId);
      const profile = profileByUserId.get(row.userId);
      const contact = {
        email: user ? user.email : null,
        phoneNumber: user ? user.phoneNumber : null,
        firstName: profile ? profile.firstName : null,
        lastName: profile ? profile.lastName : null,
      };
      return { ...row, user: contact, requestedUser: contact };
    });
  }

  function pick(body, existing = {}) {
    const values = {};
    const assign = (key, coerce) => {
      if (body[key] !== undefined) {
        values[key] = coerce(body[key]);
      }
    };
    assign('userId', toText);
    assign('redemptionModeId', toOptionalText);
    assign('redemptionModeTitle', toOptionalText);
    assign('pointsRequested', (value) => toInt(value, existing.pointsRequested || 0));
    assign('pointsRedeemed', (value) => toInt(value, existing.pointsRedeemed || 0));
    assign('redemptionRequestStatus', (value) => toOptionalText(value) || existing.redemptionRequestStatus || 'Pending');
    assign('notes', toOptionalText);
    assign('adminNotes', toOptionalText);
    assign('redemptionDate', toDate);
    assign('cancellationDate', toDate);
    assign('approvedById', toOptionalText);
    assign('cancelledById', toOptionalText);
    return values;
  }

  async function create(req, res) {
    const body = req.body || {};
    const userId = toText(body.userId);
    if (!userId || !isUuid(userId)) {
      return apiResponses.validationErrorWithData(res, 'A valid userId must be specified.');
    }
    const user = await Users.findOne({ where: { id: userId } });
    if (!user) {
      return apiResponses.validationErrorWithData(res, 'User not found.');
    }
    const modeId = toOptionalText(body.redemptionModeId);
    if (!modeId || !isUuid(modeId)) {
      return apiResponses.validationErrorWithData(res, 'A valid redemptionModeId must be specified.');
    }
    let modeTitle = toOptionalText(body.redemptionModeTitle);
    if (!modeTitle) {
      const mode = await RedemptionModes.findOne({ where: { id: modeId, deletedAt: null } });
      modeTitle = mode ? mode.name : null;
    }
    const pointsRequested = toInt(body.pointsRequested ?? body.points, 0);
    const request = await RedemptionRequests.create({
      userId,
      redemptionModeId: modeId,
      redemptionModeTitle: modeTitle || 'Reward redemption',
      pointsRequested,
      pointsRedeemed: toInt(body.pointsRedeemed, 0),
      redemptionRequestStatus: toOptionalText(body.redemptionRequestStatus) || 'Pending',
      notes: toOptionalText(body.notes),
      redemptionDate: toDate(body.redemptionDate),
      requestDate: new Date(),
    });
    const [view] = await views([request]);
    return apiResponses.successResponseWithData(res, 'Success!', view);
  }

  async function update(req, res) {
    const request = await RedemptionRequests.findOne({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!request) {
      return apiResponses.notFoundResponse(res, 'Redemption request not found.');
    }
    const values = pick(req.body || {}, request);
    delete values.userId;
    await request.update(values);
    const [view] = await views([request]);
    return apiResponses.successResponseWithData(res, 'Success Update', view);
  }

  async function decide(req, res, decision) {
    const body = req.body || {};
    const id = toText(body.id || body.requestId || body.redemptionRequestId);
    const request = await RedemptionRequests.findOne({
      where: { id, deletedAt: null },
    });
    if (!request) {
      return apiResponses.notFoundResponse(res, 'Redemption request not found.');
    }
    const actorId = toOptionalText(body.approvedById || body.adminId || body.cancelledById);
    if (decision === 'approve') {
      await request.update({
        redemptionRequestStatus: 'Approved',
        approvedById: actorId,
        cancelledById: null,
        cancellationDate: null,
        redemptionDate: new Date(),
        pointsRedeemed: request.pointsRedeemed || request.pointsRequested,
      });
    } else {
      await request.update({
        redemptionRequestStatus: 'Rejected',
        cancelledById: actorId,
        approvedById: null,
        cancellationDate: new Date(),
      });
    }
    const [view] = await views([request]);
    return apiResponses.successResponseWithData(res, 'Success!', view);
  }

  const approveRequest = (req, res) => decide(req, res, 'approve');
  const rejectRequest = (req, res) => decide(req, res, 'reject');

  async function getAll(req, res) {
    const rows = await RedemptionRequests.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', await views(rows));
  }

  async function getOne(req, res) {
    const request = await RedemptionRequests.findOne({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!request) {
      return apiResponses.notFoundResponse(res, 'Redemption request not found.');
    }
    const [view] = await views([request]);
    return apiResponses.successResponseWithData(res, 'success!', view);
  }

  // Returns the panelist's redemption requests with point totals, matching the
  // shape expected by the "My Requests" screen.
  async function getAllByUserId(req, res) {
    const { userId } = req.params;
    const rows = await RedemptionRequests.findAll({
      where: { userId, deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    const allRewards = await Rewards.findAll({ where: { userId, deletedAt: null } });
    const allRequests = await RedemptionRequests.findAll({
      where: { userId, deletedAt: null },
    });
    const totalEarned = allRewards.reduce((sum, item) => sum + (Number(item.points) || 0), 0);
    const totalRedeemed = allRequests
      .filter((item) => REDEEMED_STATUSES.includes(item.redemptionRequestStatus))
      .reduce((sum, item) => sum + (Number(item.pointsRedeemed) || 0), 0);
    const totalPendingRedeemed = allRequests
      .filter((item) => item.redemptionRequestStatus === 'Pending')
      .reduce((sum, item) => sum + (Number(item.pointsRedeemed) || 0), 0);
    return apiResponses.successResponseWithData(res, 'success!', {
      data: await views(rows),
      totalEarned,
      totalRedeemed,
      totalPendingRedeemed,
      totalLeft: totalEarned - totalRedeemed,
    });
  }

  async function remove(req, res) {
    const request = await RedemptionRequests.findOne({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!request) {
      return apiResponses.notFoundResponse(res, 'Redemption request not found.');
    }
    await request.update({ deletedAt: new Date() });
    return apiResponses.successResponse(res, 'Success');
  }

  return {
    create,
    update,
    approveRequest,
    rejectRequest,
    getAll,
    getOne,
    getAllByUserId,
    remove,
  };
};
