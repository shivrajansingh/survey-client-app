const { Op } = require('sequelize');
const apiResponses = require('../components/apiresponse');
const createCrudController = require('./crudFactory');
const { toText, toOptionalText, toInt } = require('./helpers');

function normalizeOptionIds(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean).join(',');
  }
  if (value === undefined || value === null) {
    return '';
  }
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .join(',');
}

module.exports = ({ db }) => {
  const Sec = db.sec;
  const SecQuestions = db.secQuestions;
  const Questions = db.questions;
  const Options = db.options;

  const categories = createCrudController({
    model: Sec,
    label: 'SEC category',
    fields: {
      name: toText,
      description: toOptionalText,
      isActive: (value) => toInt(value, 1),
    },
  });

  async function decorate(secQuestion, cache = { questions: new Map(), options: new Map() }) {
    const plain = secQuestion.toJSON();
    const ids = String(plain.optionIds || '')
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (!cache.questions.has(plain.questionId)) {
      cache.questions.set(
        plain.questionId,
        await Questions.findOne({ where: { id: plain.questionId, deletedAt: null } }),
      );
    }
    if (!cache.options.has(plain.optionIds || '')) {
      const options = ids.length > 0
        ? await Options.findAll({ where: { id: { [Op.in]: ids }, deletedAt: null } })
        : [];
      cache.options.set(plain.optionIds || '', options);
    }
    const question = cache.questions.get(plain.questionId);
    const options = cache.options.get(plain.optionIds || '') || [];
    return {
      ...plain,
      question: question ? question.toJSON() : null,
      option: options.length > 0 ? options[0].toJSON() : null,
      options: options.map((option) => option.toJSON()),
    };
  }

  async function createQuestion(req, res) {
    const body = req.body || {};
    const categoryId = toText(body.socioeconomicclassificationid);
    const questionId = toText(body.questionId);
    const category = await Sec.findOne({ where: { id: categoryId, deletedAt: null } });
    if (!category) {
      return apiResponses.validationErrorWithData(res, 'SEC category not found.');
    }
    const question = await Questions.findOne({ where: { id: questionId, deletedAt: null } });
    if (!question) {
      return apiResponses.validationErrorWithData(res, 'Question not found.');
    }
    const existing = await SecQuestions.findOne({
      where: {
        questionId,
        socioeconomicclassificationid: categoryId,
        deletedAt: null,
      },
    });
    if (existing) {
      return apiResponses.validationErrorWithData(res, 'Question is already exist!');
    }
    const secQuestion = await SecQuestions.create({
      socioeconomicclassificationid: categoryId,
      questionId,
      operand: toInt(body.operand, 1),
      optionIds: normalizeOptionIds(body.optionIds),
    });
    return apiResponses.successResponseWithData(
      res,
      'Success!',
      await decorate(secQuestion),
    );
  }

  async function getSecQuestion(req, res) {
    const secQuestion = await SecQuestions.findOne({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!secQuestion) {
      return apiResponses.notFoundResponse(res, 'SEC question not found.');
    }
    const decorated = await decorate(secQuestion);
    const category = await Sec.findOne({
      where: { id: secQuestion.socioeconomicclassificationid, deletedAt: null },
    });
    return apiResponses.successResponseWithData(res, 'Success!', {
      ...decorated,
      sec: category ? category.toJSON() : null,
    });
  }

  async function getSecQuestions(req, res) {
    const rows = await SecQuestions.findAll({
      where: { socioeconomicclassificationid: req.params.secId, deletedAt: null },
      order: [['createdAt', 'ASC']],
    });
    const cache = { questions: new Map(), options: new Map() };
    const data = [];
    for (const row of rows) {
      data.push(await decorate(row, cache));
    }
    return apiResponses.successResponseWithData(res, 'Success!', data);
  }

  async function removeQuestion(req, res) {
    const secQuestion = await SecQuestions.findOne({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!secQuestion) {
      return apiResponses.notFoundResponse(res, 'SEC question not found.');
    }
    await secQuestion.update({ deletedAt: new Date() });
    return apiResponses.successResponseWithData(res, 'Success!', secQuestion.id);
  }

  return {
    ...categories,
    createQuestion,
    getSecQuestion,
    getSecQuestions,
    removeQuestion,
  };
};
