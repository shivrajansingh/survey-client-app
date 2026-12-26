// Optional Vercel Serverless Function entry point.
// Deploy the `server/` directory as its own Vercel project (Root Directory:
// server). Use PostgreSQL (DB_DIALECT=postgres) in that project because the
// serverless filesystem is read-only and ephemeral. The static frontend keeps
// deploying from the repository root as before.
const { loadConfig } = require('../src/config/env');
const { createSequelize } = require('../src/config/database');
const { initModels } = require('../src/models');
const { createMailer } = require('../src/config/mailer');
const { createApp } = require('../src/app');
const { seedDemoData, isDatabaseEmpty } = require('../src/seed/seed');

let ready = null;

async function getApp() {
  if (!ready) {
    ready = (async () => {
      const config = loadConfig();
      if (config.db.dialect === 'sqlite' && config.db.storage !== ':memory:') {
        console.warn('[serverless] SQLite storage is ephemeral on serverless functions; set DB_DIALECT=postgres for persistent data.');
      }
      const sequelize = createSequelize(config.db);
      const db = initModels(sequelize);
      await sequelize.sync();
      if (config.seedDemoData && await isDatabaseEmpty(db)) {
        await seedDemoData({ db, config });
      }
      return createApp({ db, config, mailer: createMailer(config) });
    })();
  }
  return ready;
}

module.exports = async (req, res) => {
  try {
    const app = await getApp();
    app(req, res);
  } catch (err) {
    console.error('[serverless] Startup failed:', err.message);
    res.statusCode = 500;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ status: 0, message: 'Server failed to start' }));
  }
};
