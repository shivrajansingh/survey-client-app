const apiResponses = require('../components/apiresponse');
const { toText, toOptionalText, toInt, toBool, parseLimit } = require('./helpers');

module.exports = ({ db }) => {
  const Questions = db.questions;
  const Options = db.options;

  function optionValues(item, questionId) {
    return {
      questionId,
      value: toText(item.value),
      hint: toOptionalText(item.hint),
      displayOrder: toInt(item.displayOrder, 0),
      isActive: toBool(item.isActive, true),
    };
  }

  async function create(req, res) {
    const text = toText(req.body.text);
    const existing = await Questions.findOne({ where: { text, deletedAt: null } });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'Question is already exist!');
    }
    const question = await Questions.create({
      text,
      profileId: toOptionalText(req.body.profileId),
      hint: toOptionalText(req.body.hint),
      displayOrder: toInt(req.body.displayOrder, 0),
      displayType: toInt(req.body.displayType, 1),
      dataType: toInt(req.body.dataType, 1),
      isActive: toBool(req.body.isActive, true),
    });
    const options = Array.isArray(req.body.options) ? req.body.options : [];
    if (options.length > 0) {
      await Options.bulkCreate(options.map((item) => optionValues(item, question.id)));
    }
    const created = await Questions.findByPk(question.id, {
      include: [{ model: Options, as: 'options' }],
    });
    return apiResponses.successResponseWithData(res, 'Success!', created || question);
  }

  async function update(req, res) {
    const question = await Questions.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!question) {
      return apiResponses.notFoundResponse(res, 'Question not found.');
    }
    const text = toText(req.body.text);
    if (text && text !== question.text) {
      const duplicate = await Questions.findOne({ where: { text, deletedAt: null } });
      if (duplicate && duplicate.id !== question.id) {
        return apiResponses.validationErrorWithData(res, 'Question is already exist!');
      }
    }
    await question.update({
      text: text || question.text,
      profileId: req.body.profileId !== undefined
        ? toOptionalText(req.body.profileId)
        : question.profileId,
      hint: req.body.hint !== undefined ? toOptionalText(req.body.hint) : question.hint,
      displayOrder: req.body.displayOrder !== undefined
        ? toInt(req.body.displayOrder, question.displayOrder)
        : question.displayOrder,
      displayType: req.body.displayType !== undefined
        ? toInt(req.body.displayType, question.displayType)
        : question.displayType,
      dataType: req.body.dataType !== undefined
        ? toInt(req.body.dataType, question.dataType)
        : question.dataType,
      isActive: req.body.isActive !== undefined
        ? toBool(req.body.isActive, question.isActive)
        : question.isActive,
    });

    const options = Array.isArray(req.body.options) ? req.body.options : [];
    const optionsToInsert = options.filter((item) => !item.id);
    const optionsToUpdate = options.filter((item) => item.id);
    if (optionsToInsert.length > 0) {
      await Options.bulkCreate(optionsToInsert.map((item) => optionValues(item, question.id)));
    }
    for (const item of optionsToUpdate) {
      await Options.update(
        optionValues(item, question.id),
        { where: { id: item.id, questionId: question.id } },
      );
    }

    const updated = await Questions.findByPk(question.id, {
      include: [{ model: Options, as: 'options' }],
    });
    return apiResponses.successResponseWithData(res, 'Success Update', updated || question);
  }

  async function getAll(req, res) {
    const rows = await Questions.findAll({
      where: { profileId: req.params.profileId, deletedAt: null },
      limit: parseLimit(req.params.limit),
      order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', rows);
  }

  async function getOne(req, res) {
    const question = await Questions.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!question) {
      return apiResponses.notFoundResponse(res, 'Question not found.');
    }
    const options = await Options.findAll({
      where: { questionId: question.id, deletedAt: null },
      order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', {
      ...question.toJSON(),
      options,
    });
  }

  async function getQuestionOptions(req, res) {
    const options = await Options.findAll({
      where: { questionId: req.params.id, deletedAt: null },
      order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']],
    });
    return apiResponses.successResponseWithData(res, 'success!', options);
  }

  async function remove(req, res) {
    const question = await Questions.findOne({ where: { id: req.params.id, deletedAt: null } });
    if (!question) {
      return apiResponses.notFoundResponse(res, 'Question not found.');
    }
    const deletedAt = new Date();
    await question.update({ deletedAt });
    await Options.update({ deletedAt }, { where: { questionId: question.id, deletedAt: null } });
    return apiResponses.successResponse(res, 'Success');
  }

  return { create, update, getAll, getOne, getQuestionOptions, remove };
};
