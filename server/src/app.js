const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const { createAuth } = require('./middleware/auth');
const { createUploader } = require('./components/upload');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { loadDocument } = require('./docs/swagger');
const createApiRouter = require('./routes');

// Routes that stay reachable without a token when AUTH_REQUIRED=true.
const PUBLIC_API_ROUTES = [
  /^\/api\/v1\/auth\/user\/login\/?$/,
  /^\/api\/v1\/auth\/user\/signup\/?$/,
  /^\/api\/v1\/auth\/user\/verify-email\/?$/,
  /^\/api\/v1\/auth\/user\/verify-mobile\/?$/,
  /^\/api\/v1\/auth\/user\/reset-password\/?$/,
  /^\/api\/v1\/auth\/user\/Updatenew-password\/[^/]+\/?$/,
];

function swaggerDocumentFor(config) {
  const document = loadDocument();
  const serverUrl = config.swagger && config.swagger.serverUrl;
  if (serverUrl) {
    try {
      const parsed = new URL(serverUrl);
      document.host = parsed.host;
      document.basePath = parsed.pathname.replace(/\/+$/, '') || '/';
      document.schemes = [parsed.protocol.replace(':', '')];
    } catch (err) {
      // Keep the generated defaults when PUBLIC_API_URL is not a valid URL.
    }
  } else {
    document.host = `localhost:${config.port}`;
  }
  return document;
}

function createApp({ db, config, mailer }) {
  const app = express();
  app.disable('x-powered-by');
  if (config.trustProxy) {
    app.set('trust proxy', 1);
  }

  if (config.corsOrigins === '*') {
    app.use(cors());
  } else {
    app.use(cors({ origin: config.corsOrigins }));
  }
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.get('/', (req, res) => {
    res.json({
      status: 1,
      message: 'Survey Client App API',
      data: {
        apiBase: '/api/v1',
        health: '/health',
        docs: config.swagger.enabled ? '/api-docs' : null,
      },
    });
  });

  app.get('/health', async (req, res) => {
    try {
      await db.sequelize.authenticate();
      return res.json({
        status: 1,
        message: 'ok',
        data: {
          service: 'survey-client-app-server',
          database: db.sequelize.getDialect(),
          authRequired: config.authRequired,
        },
      });
    } catch (err) {
      return res.status(503).json({ status: 0, message: 'Database unavailable' });
    }
  });

  // Uploaded profile images and any other static assets live in `uploadDir`.
  app.use('/Images', express.static(config.uploadDir));

  if (config.swagger.enabled) {
    const swaggerDocument = swaggerDocumentFor(config);
    app.use(
      '/api-docs',
      swaggerUi.serve,
      swaggerUi.setup(swaggerDocument, { customSiteTitle: 'Survey Client App API' }),
    );
  }

  const auth = createAuth(config);
  const upload = createUploader(config);
  const apiRouter = createApiRouter({ db, config, mailer, auth, upload });

  if (config.authRequired) {
    app.use('/api/v1', (req, res, next) => {
      const pathname = req.originalUrl.split('?')[0];
      if (PUBLIC_API_ROUTES.some((pattern) => pattern.test(pathname))) {
        return next();
      }
      return auth.userAuth(req, res, next);
    });
  }
  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp, PUBLIC_API_ROUTES };
