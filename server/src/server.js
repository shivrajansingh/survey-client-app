const { loadConfig } = require('./config/env');
const { createSequelize } = require('./config/database');
const { initModels } = require('./models');
const { createMailer } = require('./config/mailer');
const { createApp } = require('./app');
const { seedDemoData, isDatabaseEmpty } = require('./seed/seed');

async function start() {
  const config = loadConfig();
  const sequelize = createSequelize(config.db);
  const db = initModels(sequelize);

  await sequelize.authenticate();
  await sequelize.sync();

  if (config.seedDemoData && await isDatabaseEmpty(db)) {
    await seedDemoData({ db, config });
    console.log(`[seed] Demo data inserted. Example login: admin@example.com / ${config.demoUserPassword}`);
  }

  if (config.jwtEphemeralSecret) {
    console.warn('[auth] JWT_SECRET is not set; using a random per-process secret (tokens are invalidated on restart).');
  }

  const mailer = createMailer(config);
  const app = createApp({ db, config, mailer });

  const server = app.listen(config.port, () => {
    const storage = config.db.dialect === 'sqlite' ? ` (storage: ${config.db.storage})` : '';
    console.log(`Survey Client App API listening on http://localhost:${config.port} - database: ${config.db.dialect}${storage}`);
    if (config.swagger.enabled) {
      console.log(`API docs: http://localhost:${config.port}/api-docs`);
    }
  });

  const shutdown = () => {
    server.close(() => {
      sequelize.close().finally(() => process.exit(0));
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('[startup] Failed to start Survey Client App API:', err.message);
  process.exit(1);
});
