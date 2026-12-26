const { loadConfig } = require('../config/env');
const { createSequelize } = require('../config/database');
const { initModels } = require('../models');
const { buildDemoData } = require('./demoData');

async function isDatabaseEmpty(db) {
  const count = await db.user.count();
  return count === 0;
}

// Inserts the bundled example dataset (neutral names, example.com addresses,
// fictional surveys) inside a single transaction.
async function seedDemoData({ db, config, logger = console }) {
  const data = buildDemoData(config);
  await db.sequelize.transaction(async (transaction) => {
    const options = { transaction };
    await db.user.bulkCreate(data.users, options);
    await db.basicProfile.bulkCreate(data.basicProfiles, options);
    await db.countries.bulkCreate(data.countries, options);
    await db.states.bulkCreate(data.states, options);
    await db.city.bulkCreate(data.cities, options);
    await db.partners.bulkCreate(data.partners, options);
    await db.labels.bulkCreate(data.labels, options);
    await db.marketingLinks.bulkCreate(data.marketingLinks, options);
    await db.redemptionMode.bulkCreate(data.redemptionModes, options);
    await db.surveys.bulkCreate(data.surveys, options);
    await db.blacklistedSurveys.bulkCreate(data.blacklistedSurveys, options);
    await db.profiles.bulkCreate(data.profiles, options);
    await db.questions.bulkCreate(data.questions, options);
    await db.options.bulkCreate(data.options, options);
    await db.sec.bulkCreate(data.sec, options);
    await db.secQuestions.bulkCreate(data.secQuestions, options);
    await db.rewards.bulkCreate(data.rewards, options);
    await db.referrals.bulkCreate(data.referrals, options);
    await db.redemptionRequest.bulkCreate(data.redemptionRequests, options);
  });
  logger.info(
    `[seed] Inserted ${data.users.length} users, ${data.surveys.length} surveys, ${data.profiles.length} profile sections, `
    + `${data.questions.length} questions and related demo records.`,
  );
  return data;
}

async function runCli() {
  const args = process.argv.slice(2);
  const reset = args.includes('--reset');
  const config = loadConfig();

  if (reset && config.isProduction && !args.includes('--force')) {
    console.error('[seed] Refusing to reset the database with NODE_ENV=production. Pass --force to continue.');
    process.exit(1);
  }

  const sequelize = createSequelize(config.db);
  const db = initModels(sequelize);
  await sequelize.authenticate();

  if (reset) {
    await sequelize.sync({ force: true });
    console.log('[seed] Database schema recreated.');
  } else {
    await sequelize.sync();
  }

  if (reset || await isDatabaseEmpty(db)) {
    await seedDemoData({ db, config });
    console.log(`[seed] Done. Example login: admin@example.com / ${config.demoUserPassword}`);
  } else {
    console.log('[seed] Database already contains users; nothing inserted. Use "npm run db:reset" to recreate and reseed.');
  }
  await sequelize.close();
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error('[seed] Failed:', err.message);
    process.exit(1);
  });
}

module.exports = { seedDemoData, isDatabaseEmpty };
