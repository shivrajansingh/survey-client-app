const apiResponses = require('../components/apiresponse');
const { toText, toOptionalText, toInt, parseLimit } = require('./helpers');

module.exports = ({ db }) => {
  const Countries = db.countries;
  const States = db.states;
  const Cities = db.city;

  const activeCountries = (extra = {}) => Countries.findAll({
    where: { deletedAt: null, ...extra },
  });

  async function create(req, res) {
    const name = toText(req.body.name);
    const existing = await Countries.findOne({ where: { name, deletedAt: null } });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'Name is already exist!');
    }
    const country = await Countries.create({ name });
    return apiResponses.successResponseWithData(res, 'Success!', country);
  }

  async function update(req, res) {
    const country = await Countries.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!country) {
      return apiResponses.notFoundResponse(res, 'Country not found.');
    }
    const name = toText(req.body.name);
    const duplicate = await Countries.findOne({ where: { name, deletedAt: null } });
    if (duplicate && duplicate.id !== country.id) {
      return apiResponses.validationErrorWithData(res, 'Name is already exist!');
    }
    await country.update({ name });
    return apiResponses.successResponseWithData(res, 'Success Update', country);
  }

  async function getAll(req, res) {
    const rows = await Countries.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getOne(req, res) {
    const country = await Countries.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!country) {
      return apiResponses.notFoundResponse(res, 'Country not found.');
    }
    return apiResponses.successResponseWithData(res, 'success!', country);
  }

  async function remove(req, res) {
    const country = await Countries.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!country) {
      return apiResponses.notFoundResponse(res, 'Country not found.');
    }
    await country.update({ deletedAt: new Date() });
    return apiResponses.successResponse(res, 'Success');
  }

  async function createState(req, res) {
    const countryId = toText(req.body.countryId);
    const name = toText(req.body.name);
    const country = await Countries.findOne({ where: { id: countryId, deletedAt: null } });
    if (!country) {
      return apiResponses.validationErrorWithData(res, 'Country not found.');
    }
    const existing = await States.findOne({ where: { name, countryId, deletedAt: null } });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'State already exists for this country.');
    }
    const state = await States.create({ name, countryId });
    return apiResponses.successResponseWithData(res, 'Success!', state);
  }

  async function createCity(req, res) {
    const stateId = toText(req.body.stateId);
    const name = toText(req.body.name);
    const state = await States.findOne({ where: { id: stateId, deletedAt: null } });
    if (!state) {
      return apiResponses.validationErrorWithData(res, 'State not found.');
    }
    const existing = await Cities.findOne({ where: { name, stateId, deletedAt: null } });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'City already exists for this state.');
    }
    const city = await Cities.create({
      name,
      stateId,
      tier: toInt(req.body.tier, 1),
    });
    return apiResponses.successResponseWithData(res, 'Success!', city);
  }

  async function getAllStates(req, res) {
    const rows = await States.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getAllStatesByCountryId(req, res) {
    const rows = await States.findAll({
      where: { countryId: req.params.countryId, deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getAllCities(req, res) {
    const rows = await Cities.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getAllCitiesByStateId(req, res) {
    const rows = await Cities.findAll({
      where: { stateId: req.params.stateId, deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['createdAt', 'DESC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  return {
    create,
    update,
    getAll,
    getOne,
    remove,
    createState,
    createCity,
    getAllStates,
    getAllStatesByCountryId,
    getAllCities,
    getAllCitiesByStateId,
    activeCountries,
    optionalText: toOptionalText,
  };
};
