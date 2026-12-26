const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./config/env');
const { buildSwaggerDocument } = require('./docs/swagger');

const config = loadConfig({ ...process.env, JWT_SECRET: process.env.JWT_SECRET || 'swagger-generation' });

let host = `localhost:${config.port}`;
let schemes = ['http'];
if (config.swagger.serverUrl) {
  try {
    const parsed = new URL(config.swagger.serverUrl);
    host = parsed.host;
    schemes = [parsed.protocol.replace(':', '')];
  } catch (err) {
    // Keep localhost defaults when PUBLIC_API_URL is not a valid URL.
  }
}

const document = buildSwaggerDocument({ host, schemes });
const outputFile = path.join(__dirname, '../docs/swagger_output.json');
fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, `${JSON.stringify(document, null, 2)}\n`, 'utf8');
console.log(`Swagger document written to ${outputFile} (${Object.keys(document.paths).length} paths).`);
