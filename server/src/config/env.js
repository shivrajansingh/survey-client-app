const path = require('path');
const crypto = require('crypto');
const dotenv = require('dotenv');

const SERVER_ROOT = path.resolve(__dirname, '../..');
const DEFAULT_DEMO_PASSWORD = 'DemoPass123!';

dotenv.config({ path: path.join(SERVER_ROOT, '.env') });

function toBool(value, fallback = false) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
}

function toInt(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseOrigins(value) {
  if (!value || String(value).trim() === '*') {
    return '*';
  }
  return String(value)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  const port = toInt(env.PORT, 9000);
  const dialect = (env.DB_DIALECT || 'sqlite').trim().toLowerCase();

  let jwtSecret = env.JWT_SECRET || '';
  if (!jwtSecret) {
    if (nodeEnv === 'production') {
      throw new Error('JWT_SECRET must be set when NODE_ENV=production.');
    }
    jwtSecret = crypto.randomBytes(48).toString('hex');
  }

  let storage = env.DB_STORAGE || path.join('data', 'survey-client-app.sqlite');
  if (dialect === 'sqlite' && storage !== ':memory:' && !path.isAbsolute(storage)) {
    storage = path.resolve(SERVER_ROOT, storage);
  }

  return {
    serverRoot: SERVER_ROOT,
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port,
    publicApiUrl: (env.PUBLIC_API_URL || `http://localhost:${port}`).replace(/\/+$/, ''),
    appBaseUrl: (env.APP_BASE_URL || 'http://localhost:5173').replace(/\/+$/, ''),
    corsOrigins: parseOrigins(env.CORS_ORIGINS),
    authRequired: toBool(env.AUTH_REQUIRED, false),
    trustProxy: toBool(env.TRUST_PROXY, false),
    jwtSecret,
    jwtEphemeralSecret: !env.JWT_SECRET,
    jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
    seedDemoData: toBool(env.SEED_DEMO_DATA, true),
    demoUserPassword: env.DEMO_USER_PASSWORD || DEFAULT_DEMO_PASSWORD,
    db: {
      dialect,
      storage,
      host: env.DB_HOST || 'localhost',
      port: toInt(env.DB_PORT, 5432),
      name: env.DB_NAME || 'survey_client_app',
      user: env.DB_USER || 'postgres',
      password: env.DB_PASSWORD || '',
      ssl: toBool(env.DB_SSL, false),
      logging: toBool(env.DB_LOGGING, false),
    },
    smtp: {
      host: env.SMTP_HOST || '',
      port: toInt(env.SMTP_PORT, 587),
      secure: toBool(env.SMTP_SECURE, false),
      user: env.SMTP_USER || '',
      pass: env.SMTP_PASSWORD || '',
      from: env.MAIL_FROM || 'Survey Client App <no-reply@example.com>',
    },
    uploadDir: path.resolve(SERVER_ROOT, env.UPLOAD_DIR || 'uploads'),
    uploadMaxBytes: toInt(env.UPLOAD_MAX_BYTES, 5 * 1024 * 1024),
    swagger: {
      enabled: toBool(env.SWAGGER_ENABLED, true),
      serverUrl: (env.PUBLIC_API_URL || '').replace(/\/+$/, ''),
    },
  };
}

module.exports = { loadConfig, SERVER_ROOT, DEFAULT_DEMO_PASSWORD };
