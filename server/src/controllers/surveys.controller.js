const apiResponses = require('../components/apiresponse');
const {
  toText,
  toOptionalText,
  toInt,
  toFloat,
  toBool,
  toDate,
  parseLimit,
} = require('./helpers');

const SURVEY_FIELDS = {
  name: toText,
  company: toOptionalText,
  client: toOptionalText,
  description: toOptionalText,
  description_one: toOptionalText,
  description_two: toOptionalText,
  description_three: toOptionalText,
  description_four: toOptionalText,
  disclaimer: toOptionalText,
  country: toOptionalText,
  colorcode: toOptionalText,
  isActive: (value) => toBool(value, true),
  url: toOptionalText,
  ceggPoints: (value) => toInt(value, 0),
  publishDate: toDate,
  expiryDate: toDate,
  closeDate: toDate,
  userLimitCutoff: (value) => toInt(value, 0),
  userLimitCommitted: (value) => toInt(value, 0),
  surveyType: (value) => toOptionalText(value) || 'Open',
  pointAllocationType: (value) => toOptionalText(value) || 'Manual',
  surveyLength: (value) => toInt(value, 0),
  companyLogo: toOptionalText,
  outlierCutoffTime: (value) => toInt(value, 0),
  costPerInterview: (value) => toFloat(value, 0),
  minimumInterviewDuration: (value) => toInt(value, 0),
  useUniqueLinks: (value) => toBool(value, false),
  ipUnique: (value) => toBool(value, false),
  isPaused: (value) => toBool(value, false),
  surveyUrlIdentifier: toOptionalText,
};

module.exports = ({ db }) => {
  const Surveys = db.surveys;
  const BlacklistedSurveys = db.blacklistedSurveys;

  function pickSurvey(body) {
    const values = {};
    for (const [name, coerce] of Object.entries(SURVEY_FIELDS)) {
      if (body && Object.prototype.hasOwnProperty.call(body, name)) {
        values[name] = coerce(body[name]);
      }
    }
    return values;
  }

  function blacklistIdFrom(body) {
    if (!Array.isArray(body.blacklistSurvey) || body.blacklistSurvey.length === 0) {
      return null;
    }
    const value = body.blacklistSurvey[0];
    return value ? String(value) : null;
  }

  async function create(req, res) {
    const body = req.body || {};
    const values = pickSurvey(body);
    const existing = await Surveys.findOne({ where: { name: values.name, deletedAt: null } });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'Name is already exist!');
    }
    const survey = await Surveys.create(values);
    const blacklistId = blacklistIdFrom(body);
    if (blacklistId) {
      await BlacklistedSurveys.create({
        surveyId: survey.id,
        blacklistSurveyId: blacklistId,
      });
    }
    const created = await Surveys.findByPk(survey.id, {
      include: [{ model: BlacklistedSurveys, as: 'surveyblacklistentity' }],
    });
    return apiResponses.successResponseWithData(res, 'Success!', created || survey);
  }

  async function update(req, res) {
    const body = req.body || {};
    const survey = await Surveys.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!survey) {
      return apiResponses.notFoundResponse(res, 'Survey not found.');
    }
    const values = pickSurvey(body);
    if (values.name && values.name !== survey.name) {
      const duplicate = await Surveys.findOne({ where: { name: values.name, deletedAt: null } });
      if (duplicate && duplicate.id !== survey.id) {
        return apiResponses.validationErrorWithData(res, 'Name is already exist!');
      }
    }
    await survey.update(values);

    if (Array.isArray(body.blacklistSurvey)) {
      const blacklistId = blacklistIdFrom(body);
      const existing = await BlacklistedSurveys.findOne({ where: { surveyId: survey.id } });
      if (blacklistId && existing) {
        await existing.update({ blacklistSurveyId: blacklistId });
      } else if (blacklistId) {
        await BlacklistedSurveys.create({
          surveyId: survey.id,
          blacklistSurveyId: blacklistId,
        });
      } else if (existing) {
        await existing.destroy();
      }
    }

    const updated = await Surveys.findByPk(survey.id, {
      include: [{ model: BlacklistedSurveys, as: 'surveyblacklistentity' }],
    });
    return apiResponses.successResponseWithData(res, 'Success Update', updated || survey);
  }

  async function getAll(req, res) {
    const rows = await Surveys.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getOne(req, res) {
    const survey = await Surveys.findOne({
      where: { id: req.params.id, deletedAt: null },
      include: [{ model: BlacklistedSurveys, as: 'surveyblacklistentity' }],
    });
    if (!survey) {
      return apiResponses.notFoundResponse(res, 'Survey not found.');
    }
    return apiResponses.successResponseWithData(res, 'success!', survey);
  }

  async function remove(req, res) {
    const survey = await Surveys.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!survey) {
      return apiResponses.notFoundResponse(res, 'Survey not found.');
    }
    await survey.update({ deletedAt: new Date() });
    return apiResponses.successResponse(res, 'Success');
  }

  return { create, update, getAll, getOne, remove };
};
