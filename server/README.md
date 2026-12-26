# Survey Client App – API Server

Express + Sequelize REST API for Survey Client App. It lives in `server/` of the `survey-client-app` repository; see the [root README](../README.md) for the full monorepo documentation (features, environment tables, API coverage and deployment notes).

## Quick start

```bash
cd server
npm install
npm run dev        # or: npm start
```

No configuration is needed for local development:

- SQLite database file created at `data/survey-client-app.sqlite`
- Example data seeded automatically on first start (`SEED_DEMO_DATA=true`)
- Swagger UI at `http://localhost:9000/api-docs`
- Outbound email disabled (verification/reset emails are skipped and logged)

Seeded demo accounts use the password from `DEMO_USER_PASSWORD` (default `DemoPass123!`):

| Workspace | Email |
| --- | --- |
| Admin | `admin@example.com` |
| Panelist | `panelist@example.com` |

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the server (`node src/server.js`) |
| `npm run dev` | Start with file watching (`node --watch`) |
| `npm run db:seed` | Create tables and insert example data if the database is empty |
| `npm run db:reset` | Drop/recreate all tables and reseed (blocked on `NODE_ENV=production` without `--force`) |
| `npm run swagger` | Regenerate `docs/swagger_output.json` |
| `npm test` | API integration tests (Node test runner + Supertest, in-memory SQLite) |
| `npm run lint` | ESLint |
| `node scripts/smoke.js http://localhost:9000` | End-to-end smoke checks against a running server |

## Configuration

Copy `.env.example` to `.env` and adjust as needed. Every variable is optional for demo mode; never commit real credentials. Highlights:

| Variable | Purpose | Example |
| --- | --- | --- |
| `PORT` | HTTP port | `9000` |
| `CORS_ORIGINS` | Allowed browser origins (`*` or comma-separated) | `http://localhost:5173` |
| `JWT_SECRET` | Token signing secret (required in production) | `your-long-random-secret` |
| `AUTH_REQUIRED` | Require JWT on `/api/v1` except public auth routes | `false` |
| `DB_DIALECT` | `sqlite` (default) or `postgres` | `sqlite` |
| `DB_STORAGE` | SQLite file or `:memory:` | `data/survey-client-app.sqlite` |
| `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` / `DB_SSL` | PostgreSQL connection | `localhost` / `5432` / `survey_client_app` / `postgres` / `your-database-password` / `false` |
| `SEED_DEMO_DATA` / `DEMO_USER_PASSWORD` | First-start example seeding and demo account password | `true` / `ChangeMe123!` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASSWORD` / `MAIL_FROM` | Optional SMTP for verification/reset emails | `smtp.example.com` / `587` / `false` / `your-smtp-user` / `your-smtp-password` / `Survey Client App <no-reply@example.com>` |
| `UPLOAD_DIR` / `UPLOAD_MAX_BYTES` | Profile image storage and size limit | `uploads` / `5242880` |
| `SWAGGER_ENABLED` | Serve `/api-docs` | `true` |

## PostgreSQL

```bash
createdb survey_client_app
# either let the server create tables on startup, or apply the generic schema:
psql -d survey_client_app -f db/schema.postgres.sql
```

Then set `DB_DIALECT=postgres` and the `DB_*` variables in `.env`, and run `npm run db:seed` to insert the example data (or `SEED_DEMO_DATA=false` for an empty database).

## Structure

```text
server/
├─ api/index.js              # Optional Vercel serverless entry
├─ db/schema.postgres.sql    # Generic PostgreSQL DDL (example)
├─ docs/swagger_output.json  # Generated Swagger 2.0 document
├─ scripts/smoke.js          # Smoke check script
├─ src/
│  ├─ app.js                 # Express app factory
│  ├─ server.js              # HTTP server bootstrap
│  ├─ config/                # env.js, database.js, mailer.js
│  ├─ components/            # apiresponse.js, asyncHandler.js, upload.js
│  ├─ controllers/           # Resource controllers and CRUD factory
│  ├─ docs/swagger.js        # Swagger document definition
│  ├─ middleware/            # auth.js, validate.js, duplicateCheck.js, errorHandler.js
│  ├─ models/                # Sequelize models
│  ├─ routes/                # /api/v1 routers
│  ├─ seed/                  # demoData.js, seed.js
│  └─ swagger.js             # Writes docs/swagger_output.json
├─ test/api.test.js          # Integration tests
├─ .env.example
├─ eslint.config.js
├─ package.json
└─ vercel.json               # Optional serverless rewrites
```

## Notes

- Responses use the envelope `{ status: 1, message, data }` (success) or `{ status: 0, message, data? }` (error).
- Routes stay open unless `AUTH_REQUIRED=true`, because the bundled frontend does not yet send the JWT with Axios requests.
- Not implemented yet: samples, newsletters, messages, survey templates/email schedules, survey assignments/partner links/callbacks/dashboards, saved profile responses, notifications/device tokens, ZIP-code lookups. See the root README for the complete coverage table.
- `POST /api/v1/auth/user/verify-mobile` is a demo helper that confirms the phone number without sending an SMS.
