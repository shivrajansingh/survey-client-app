const fs = require('fs');
const path = require('path');
const { Sequelize } = require('sequelize');

function createSequelize(dbConfig) {
  const common = {
    logging: dbConfig.logging ? (message) => console.log(`[sql] ${message}`) : false,
    benchmark: false,
  };

  if (dbConfig.dialect === 'sqlite') {
    if (dbConfig.storage !== ':memory:') {
      fs.mkdirSync(path.dirname(dbConfig.storage), { recursive: true });
    }
    return new Sequelize({
      ...common,
      dialect: 'sqlite',
      storage: dbConfig.storage,
    });
  }

  if (dbConfig.dialect === 'postgres') {
    if (!dbConfig.password) {
      throw new Error(
        'DB_PASSWORD is required when DB_DIALECT=postgres. Set it in server/.env or switch back to DB_DIALECT=sqlite.',
      );
    }
    return new Sequelize(dbConfig.name, dbConfig.user, dbConfig.password, {
      ...common,
      host: dbConfig.host,
      port: dbConfig.port,
      dialect: 'postgres',
      dialectOptions: dbConfig.ssl
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : undefined,
      pool: { max: 5, min: 0, acquire: 30000, idle: 10000 },
    });
  }

  throw new Error(
    `Unsupported DB_DIALECT "${dbConfig.dialect}". Use "sqlite" or "postgres".`,
  );
}

module.exports = { createSequelize };
