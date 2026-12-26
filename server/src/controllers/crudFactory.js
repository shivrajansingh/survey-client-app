const { Op } = require('sequelize');
const apiResponses = require('../components/apiresponse');
const { parseLimit } = require('./helpers');

// Builds the standard create / update / list / detail / soft-delete handlers
// for a Sequelize model that has a nullable `deletedAt` column.
function createCrudController({ model, label, fields, unique = ['name'], order = [['createdAt', 'DESC']] }) {
  const fieldNames = Object.keys(fields);

  function pick(body) {
    const values = {};
    for (const name of fieldNames) {
      if (body && Object.prototype.hasOwnProperty.call(body, name)) {
        values[name] = fields[name](body[name]);
      }
    }
    return values;
  }

  async function findConflict(values, excludeId) {
    for (const key of unique) {
      const value = values[key];
      if (value === undefined || value === null || value === '') {
        continue;
      }
      const where = { [key]: value, deletedAt: null };
      if (excludeId) {
        where.id = { [Op.ne]: excludeId };
      }
      const existing = await model.findOne({ where });
      if (existing) {
        return `${label} with this ${key} already exists.`;
      }
    }
    return null;
  }

  async function create(req, res) {
    const values = pick(req.body);
    const conflict = await findConflict(values);
    if (conflict) {
      return apiResponses.validationErrorWithData(res, conflict);
    }
    const record = await model.create(values);
    return apiResponses.successResponseWithData(res, 'Success!', record);
  }

  async function update(req, res) {
    const record = await model.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!record) {
      return apiResponses.notFoundResponse(res, `${label} not found.`);
    }
    const values = pick(req.body);
    const conflict = await findConflict(values, record.id);
    if (conflict) {
      return apiResponses.validationErrorWithData(res, conflict);
    }
    await record.update(values);
    return apiResponses.successResponseWithData(res, 'Success Update', record);
  }

  async function getAll(req, res) {
    const rows = await model.findAll({
      where: { deletedAt: null },
      limit: parseLimit(req.params.limit),
      order,
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getOne(req, res) {
    const record = await model.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!record) {
      return apiResponses.notFoundResponse(res, `${label} not found.`);
    }
    return apiResponses.successResponseWithData(res, 'success!', record);
  }

  async function remove(req, res) {
    const record = await model.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!record) {
      return apiResponses.notFoundResponse(res, `${label} not found.`);
    }
    await record.update({ deletedAt: new Date() });
    return apiResponses.successResponse(res, 'Success');
  }

  return { create, update, getAll, getOne, remove };
}

module.exports = createCrudController;
