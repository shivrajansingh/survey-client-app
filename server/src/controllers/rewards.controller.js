const apiResponses = require('../components/apiresponse');
const { toText, toOptionalText, toInt, toDate, parseLimit } = require('./helpers');

module.exports = ({ db }) => {
  const Rewards = db.rewards;
  const Users = db.user;
  const BasicProfile = db.basicProfile;
  const Surveys = db.surveys;
  const RedemptionRequests = db.redemptionRequest;

  async function views(rows) {
    const plainRows = rows.map((row) => row.toJSON());
    const userIds = [...new Set(plainRows.map((row) => row.userId).filter(Boolean))];
    const surveyIds = [...new Set(plainRows.map((row) => row.surveyId).filter(Boolean))];
    const users = userIds.length > 0
      ? await Users.findAll({ where: { id: userIds } })
      : [];
    const profiles = userIds.length > 0
      ? await BasicProfile.findAll({ where: { userId: userIds } })
      : [];
    const surveys = surveyIds.length > 0
      ? await Surveys.findAll({ where: { id: surveyIds } })
      : [];
    const userById = new Map(users.map((user) => [user.id, user.toJSON()]));
    const profileByUserId = new Map(profiles.map((profile) => [profile.userId, profile.toJSON()]));
    const surveyById = new Map(surveys.map((survey) => [survey.id, survey.toJSON()]));

    return plainRows.map((row) => {
      const user = userById.get(row.userId);
      const profile = profileByUserId.get(row.userId);
      const survey = row.surveyId ? surveyById.get(row.surveyId) : null;
      return {
        ...row,
        user: user
          ? {
            email: user.email,
            phoneNumber: user.phoneNumber,
            firstName: profile ? profile.firstName : null,
            lastName: profile ? profile.lastName : null,
          }
          : null,
        survey: survey ? { id: survey.id, name: survey.name } : null,
      };
    });
  }

  async function create(req, res) {
    const body = req.body || {};
    const reward = await Rewards.create({
      userId: toText(body.userId),
      points: toInt(body.points, 0),
      rewardType: toOptionalText(body.rewardType) || 'Survey Completion',
      rewardStatus: toOptionalText(body.rewardStatus) || 'Pending',
      surveyId: toOptionalText(body.surveyId),
      referralId: toOptionalText(body.referralId),
      rewardDate: toDate(body.rewardDate) || new Date(),
      grantedById: toOptionalText(body.grantedById),
    });
    const [view] = await views([reward]);
    return apiResponses.successResponseWithData(res, 'Success!', view);
  }

  async function update(req, res) {
    const reward = await Rewards.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!reward) {
      return apiResponses.notFoundResponse(res, 'Reward not found.');
    }
    const body = req.body || {};
    const values = {};
    if (body.points !== undefined) values.points = toInt(body.points, reward.points);
    if (body.rewardType !== undefined) values.rewardType = toOptionalText(body.rewardType) || reward.rewardType;
    if (body.rewardStatus !== undefined) values.rewardStatus = toOptionalText(body.rewardStatus) || reward.rewardStatus;
    if (body.surveyId !== undefined) values.surveyId = toOptionalText(body.surveyId);
    if (body.referralId !== undefined) values.referralId = toOptionalText(body.referralId);
    if (body.rewardDate !== undefined) values.rewardDate = toDate(body.rewardDate) || reward.rewardDate;
    if (body.revokeDate !== undefined) values.revokeDate = toDate(body.revokeDate);
    if (body.revokedById !== undefined) values.revokedById = toOptionalText(body.revokedById);
    if (body.grantedById !== undefined) values.grantedById = toOptionalText(body.grantedById);
    await reward.update(values);
    const [view] = await views([reward]);
    return apiResponses.successResponseWithData(res, 'Success Update', view);
  }

  async function getAll(req, res) {
    const rows = await Rewards.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', await views(rows));
  }

  async function getOne(req, res) {
    const reward = await Rewards.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!reward) {
      return apiResponses.notFoundResponse(res, 'Reward not found.');
    }
    const [view] = await views([reward]);
    return apiResponses.successResponseWithData(res, 'success!', view);
  }

  async function remove(req, res) {
    const reward = await Rewards.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!reward) {
      return apiResponses.notFoundResponse(res, 'Reward not found.');
    }
    await reward.update({ deletedAt: new Date() });
    return apiResponses.successResponse(res, 'Success');
  }

  // Returns the panelist's rewards together with point totals, matching the
  // shape expected by the "My Rewards" screen.
  async function getAllByUserId(req, res) {
    const { userId } = req.params;
    const rows = await Rewards.findAll({
      where: { userId, deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['rewardDate', 'DESC']],
    });
    const allRewards = await Rewards.findAll({ where: { userId, deletedAt: null } });
    const requests = await RedemptionRequests.findAll({
      where: { userId, deletedAt: null },
    });
    const totalEarned = allRewards.reduce((sum, item) => sum + (Number(item.points) || 0), 0);
    const totalRedeemed = requests
      .filter((item) => ['Redeemed', 'Approved'].includes(item.redemptionRequestStatus))
      .reduce((sum, item) => sum + (Number(item.pointsRedeemed) || 0), 0);
    const totalPendingRedeemed = requests
      .filter((item) => item.redemptionRequestStatus === 'Pending')
      .reduce((sum, item) => sum + (Number(item.pointsRedeemed) || 0), 0);
    return apiResponses.successResponseWithData(res, 'success!', {
      data: await views(rows),
      totalPoints: totalEarned,
      totalEarned,
      totalRedeemed,
      totalPendingRedeemed,
      totalLeft: totalEarned - totalRedeemed,
    });
  }

  return { create, update, getAll, getOne, remove, getAllByUserId };
};
