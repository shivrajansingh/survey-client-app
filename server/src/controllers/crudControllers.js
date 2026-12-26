const createCrudController = require('./crudFactory');
const { toText, toOptionalText, toInt, toFloat, toBool, toDate } = require('./helpers');

module.exports = {
  labels: ({ db }) => createCrudController({
    model: db.labels,
    label: 'Label',
    fields: {
      name: toText,
      description: toOptionalText,
    },
  }),

  partners: ({ db }) => createCrudController({
    model: db.partners,
    label: 'Partner',
    fields: {
      name: toText,
      description: toOptionalText,
      successUrl: toOptionalText,
      overQuotaUrl: toOptionalText,
      disqualifiedUrl: toOptionalText,
      badTerminatedUrl: toOptionalText,
    },
  }),

  marketingLinks: ({ db }) => createCrudController({
    model: db.marketingLinks,
    label: 'Marketing link',
    fields: {
      name: toText,
      description: toOptionalText,
      clicks: (value) => toInt(value, 0),
    },
  }),

  profiles: ({ db }) => createCrudController({
    model: db.profiles,
    label: 'Profile section',
    order: [['displayOrder', 'ASC'], ['createdAt', 'ASC']],
    fields: {
      name: toText,
      description: toOptionalText,
      displayOrder: (value) => toInt(value, 0),
    },
  }),

  options: ({ db }) => createCrudController({
    model: db.options,
    label: 'Option',
    unique: [],
    fields: {
      questionId: toText,
      value: toText,
      hint: toOptionalText,
      displayOrder: (value) => toInt(value, 0),
      isActive: (value) => toBool(value, true),
    },
  }),

  redemptionModes: ({ db }) => createCrudController({
    model: db.redemptionMode,
    label: 'Redemption mode',
    fields: {
      name: toText,
      description: toOptionalText,
      minimumPoints: (value) => toInt(value, 0),
      useName: (value) => toBool(value, false),
      usePhone: (value) => toBool(value, false),
      useAddress: (value) => toBool(value, false),
    },
  }),

  // Shared field coercers for controllers that need custom behaviour.
  coercers: { toText, toOptionalText, toInt, toFloat, toBool, toDate },
};
