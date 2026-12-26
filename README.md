# Survey Client App

Survey Client App is a monorepo for running an online survey panel: a React single-page web portal for administrators and panelists, plus the Express REST API server that backs it.

- **Admin workspace** – manage surveys, panelists, samples, newsletters, rewards, redemptions, referrals, partners and master data (countries, states, cities, profile sections, SEC questions, labels, marketing links).
- **Panelist workspace** – allows panel members to complete their profile, take assigned surveys, track reward points, request redemptions, invite friends and manage account settings.
- **API server (`server/`)** – Node.js/Express + Sequelize backend under `/api/v1` with JWT authentication, email hooks and a zero-configuration demo mode (SQLite file + example seed data) that can be switched to PostgreSQL through environment variables.

The frontend ships with a built-in **demo backend** (mock data + demo login) so it builds, runs and can be deployed without any API keys, database or secrets. It can instead talk to the bundled API server (or any other implementation of the same contract) through environment variables.

---

## Features

### Admin workspace
- **Dashboard** – survey, completion, referral and reward metrics with partner report export.
- **Schedule Survey** – filterable survey overview with details, partner link generation, templates and email schedules.
- **Surveys** – create, update, filter, export and delete surveys with publish/expiry dates, quotas, points and callback URLs.
- **Panelists** – all panelists plus Registered Only, Basic Profile Only, Unsubscribe Requests, Delete Requests and Bounces lists; detailed panelist view with profiles, surveys, rewards, referrals and redemptions.
- **Rewards & Redemptions** – review credited rewards and approve or reject redemption requests.
- **Referrals** – track invited friends and their status.
- **Samples, SEC & Profiles** – reusable panelist samples, socio-economic classification questions and profile sections with qualification questions.
- **Newsletters & Messages** – rich-text newsletter campaigns and panelist support inbox.
- **Master Settings** – redemption modes, countries, states, cities, partners, labels and marketing links.
- **Help** – built-in user guide.

### Panelist workspace
- **Dashboard** with survey, points and referral statistics.
- **My Surveys** with status, reward points, expiry dates and survey start links.
- **My Profile** overview with per-section completion progress and qualification questions.
- **My Rewards**, **My Requests**, **My Referrals** (share link or CSV upload).
- **My Settings** – profile details, unsubscribe/subscribe, account deletion request, password change.
- **Contact Us** – message form to the support team.
- Public survey callback pages (completed, over quota, terminated, quality terminated) and referral landing pages.

### Engineering
- Demo mode with bundled mock backend and example data (no secrets required).
- Optional bundled API server: Express + Sequelize, SQLite demo database by default, PostgreSQL for production.
- Seed data matching the frontend demo (same panelists, surveys, profile sections, SEC categories, rewards, referrals and redemption requests).
- Swagger/OpenAPI documentation at `/api-docs`.
- CSV export for list views and CSV import for bulk referrals.
- Responsive layout, hash-based routing, Redux state with persistence.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Frontend framework | React 17 + TypeScript |
| Build tool | Vite 6 |
| Routing | React Router 5 (hash router) |
| State | Redux, Redux Thunk, Redux Persist, Redux Form |
| UI | Material-UI 4, React-Bootstrap 1 (Bootstrap 4), custom SCSS/CSS |
| Charts / icons | Font Awesome 5 (React), Material Icons |
| HTTP | Axios (plus `fetch` for a few legacy calls) |
| Forms / editors | React Select, React Quill |
| Utilities | Moment.js, Lodash, classnames, Perfect Scrollbar |
| Optional | Firebase Cloud Messaging (push notifications) |
| Frontend tests | Vitest |
| Backend runtime | Node.js 20.19+ (CommonJS), Express 4 |
| Backend ORM / databases | Sequelize 6 – SQLite (default, zero-config demo) or PostgreSQL (`pg`) |
| Backend security | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` password hashing, `express-validator`, CORS |
| Backend extras | `nodemailer` (optional SMTP), `multer` (image uploads), `swagger-ui-express` |
| Backend tests / lint | Node.js built-in test runner + Supertest, ESLint 9 |

---

## Project Structure

```text
survey-client-app/
├─ index.html                 # Vite HTML entry
├─ public/                    # Static assets copied as-is (logos, favicon, manifest, robots.txt)
│  └─ assets/                 # css/style.css, images, notification sound
├─ src/
│  ├─ API/                    # Typed API clients per resource (Axios)
│  ├─ Components/             # Feature screens (Surveys, Panelists, Rewards, Auth, ...)
│  ├─ Layout/                 # Shell, sidebars, footers, navbar helpers
│  ├─ Shared/                 # Reusable inputs, overlays, confirmation
│  ├─ Utils/                  # URL constants, CSV parser, CSV export, date helpers
│  ├─ assets/                 # JSS theme files and bundled images
│  ├─ mock/                   # Demo backend: fixtures, request handlers, Axios/fetch adapters
│  ├─ views/                  # Dashboards and user profile
│  ├─ App.tsx                 # Route table
│  ├─ routes.js               # Sidebar/route definitions for admin, master and panelist areas
│  ├─ axiosConfig.tsx         # Axios instance (uses demo adapter when demo mode is on)
│  ├─ firebase.js             # Optional push notification bootstrap
│  └─ index.tsx               # Application entry
├─ server/                    # REST API server (optional for the frontend, required for real persistence)
│  ├─ api/index.js            # Optional Vercel serverless entry point
│  ├─ db/schema.postgres.sql  # Generic PostgreSQL schema (example DDL, optional)
│  ├─ docs/swagger_output.json# Generated Swagger 2.0 document served at /api-docs
│  ├─ scripts/smoke.js        # End-to-end smoke check against a running server
│  ├─ src/
│  │  ├─ app.js               # Express application factory
│  │  ├─ server.js            # HTTP server bootstrap (sync DB, auto-seed, listen)
│  │  ├─ config/              # Environment loader, Sequelize factory, mailer
│  │  ├─ components/          # Response envelope, async handler, upload helper
│  │  ├─ controllers/         # Resource controllers + shared CRUD factory
│  │  ├─ docs/swagger.js      # Swagger document definition + loader
│  │  ├─ middleware/          # Auth, validation, duplicate checks, error handling
│  │  ├─ models/              # Sequelize models
│  │  ├─ routes/              # /api/v1 routers
│  │  ├─ seed/                # Example data and seed CLI
│  │  └─ swagger.js           # Regenerates docs/swagger_output.json
│  ├─ test/api.test.js        # API integration tests (in-memory SQLite)
│  ├─ .env.example            # Server environment template (placeholders only)
│  ├─ eslint.config.js
│  ├─ package.json
│  └─ vercel.json             # Optional serverless deployment config
├─ .github/workflows/ci.yml   # CI: frontend typecheck/test/build + server lint/test
├─ .env.example               # Frontend environment template (placeholders only)
├─ vercel.json                # Vercel build and SPA rewrite configuration (frontend)
└─ vite.config.ts
```

---

## Prerequisites

- **Node.js 20.19+** (or 22+; tested with Node 26)
- **npm 10+**
- A modern browser
- Optional: **PostgreSQL 13+** if you want to run the API server on PostgreSQL instead of the default SQLite demo database

No Python, database or backend is required to run the frontend demo.

---

## Getting Started

### 1. Frontend in demo mode (no backend)

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`).

#### Demo login (frontend mock backend)

When demo mode is active, no backend is contacted. Use any password.

| Workspace | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | any value |
| Panelist | `panelist@example.com` | any value |

Any email containing `panelist` (or matching a mock panelist such as `taylor.brooks@example.com`) signs in to the panelist workspace; any other email signs in as an admin. The Help page and the login screen also show the demo credentials while demo mode is active.

Example demo data includes 5 surveys, 8 panelists, rewards, redemption requests, referrals, 13 profile sections with questions, samples, SEC categories, newsletters, messages, templates and email schedules. Changes made in the UI are kept in memory for the current browser session only and reset on reload.

### 2. Bundled API server (SQLite demo database)

```bash
cd server
npm install
npm run dev        # or: npm start
```

With no configuration the server:

- listens on `http://localhost:9000`,
- creates `server/data/survey-client-app.sqlite` and seeds example data on first start,
- serves Swagger docs at `http://localhost:9000/api-docs`,
- skips outbound email (verification and reset links are logged to the console instead).

Example accounts created by the seed (password = `DEMO_USER_PASSWORD`, default `DemoPass123!`):

| Workspace | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `DemoPass123!` |
| Panelist | `panelist@example.com` | `DemoPass123!` |

### 3. Frontend talking to the real API

Keep the server running, then create `.env.local` in the repository root:

```bash
VITE_DEMO_MODE=false
VITE_API_BASE_URL=http://localhost:9000
```

Restart `npm run dev`. The login screen now sends credentials to `POST /api/v1/auth/user/login`. See [Server API coverage](#server-api-coverage-vs-frontend-contract) for which screens work end-to-end against the bundled server.

### Scripts

Frontend (repository root):

| Command | Description |
| --- | --- |
| `npm run dev` / `npm start` | Start the Vite development server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests (demo backend + CSV parser) |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) – passes with zero errors |

Server (`server/`):

| Command | Description |
| --- | --- |
| `npm start` | Start the API server (`node src/server.js`) |
| `npm run dev` | Start with file watching (`node --watch`) |
| `npm run db:seed` | Create tables and insert example data if the database is empty |
| `npm run db:reset` | Drop and recreate all tables, then reseed (refuses on `NODE_ENV=production` without `--force`) |
| `npm run swagger` | Regenerate `docs/swagger_output.json` from `src/docs/swagger.js` |
| `npm test` | Run API integration tests with in-memory SQLite |
| `npm run lint` | Lint the server with ESLint |
| `node scripts/smoke.js http://localhost:9000` | Run end-to-end smoke checks against a running server |

---

## Environment Setup

### Frontend (repository root `.env` / `.env.local`)

All variables are **optional**. Copy `.env.example` to `.env` (or configure them in your hosting dashboard) and adjust as needed. Never commit real credentials.

| Variable | Description | Placeholder example |
| --- | --- | --- |
| `VITE_DEMO_MODE` | `true` serves every API request from the bundled mock backend. Defaults to demo mode when `VITE_API_BASE_URL` is empty. | `true` |
| `VITE_API_BASE_URL` | Base URL of a real backend REST API. Leave empty for demo mode. | `https://api.example.com` |
| `VITE_STATIC_BASE_URL` | Base URL for static assets served by the backend (optional). | `https://cdn.example.com` |
| `VITE_APP_BASE_URL` | Public origin used to build survey callback and partner links. Defaults to the current browser origin. | `https://survey.example.com` |
| `VITE_TINY_MCE_API_KEY` | Optional TinyMCE key for the rich-text editor integration. | `your-tinymce-api-key` |
| `VITE_FIREBASE_API_KEY` | Optional Firebase web API key (push notifications). | `your-firebase-api-key` |
| `VITE_FIREBASE_AUTH_DOMAIN` | Optional Firebase auth domain. | `your-project.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Optional Firebase project ID. | `your-project` |
| `VITE_FIREBASE_STORAGE_BUCKET` | Optional Firebase storage bucket. | `your-project.appspot.com` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional Firebase sender ID. | `000000000000` |
| `VITE_FIREBASE_APP_ID` | Optional Firebase app ID. | `1:000000000000:web:0000000000000000` |
| `VITE_FIREBASE_MEASUREMENT_ID` | Optional Firebase measurement ID. | `G-XXXXXXXXXX` |
| `VITE_FIREBASE_VAPID_KEY` | Optional Web Push certificate key for FCM. | `your-vapid-public-key` |

Notes:
- Firebase Cloud Messaging is **disabled** unless all Firebase values and the VAPID key are provided; the app runs normally without push notifications.
- When `VITE_DEMO_MODE=false` and `VITE_API_BASE_URL` is set, all API calls go to the real backend.
- Use `.env.local` for local overrides; environment files are ignored by git.

### Server (`server/.env`)

All variables are **optional** for local demo mode. Copy `server/.env.example` to `server/.env` and adjust as needed. Never commit real credentials.

| Variable | Description | Placeholder example |
| --- | --- | --- |
| `NODE_ENV` | `development`, `test` or `production`. In production `JWT_SECRET` is mandatory and `db:reset` requires `--force`. | `development` |
| `PORT` | HTTP port of the API server. | `9000` |
| `PUBLIC_API_URL` | Public URL of the API, used for Swagger "Try it out" and docs host. | `http://localhost:9000` |
| `APP_BASE_URL` | Public URL of the web app, used for links inside emails. | `http://localhost:5173` |
| `CORS_ORIGINS` | Comma-separated allowed browser origins, or `*` for any origin. | `http://localhost:5173` |
| `AUTH_REQUIRED` | `true` requires a valid JWT on every `/api/v1` route except public auth routes. Keep `false` while the bundled frontend does not send tokens. | `false` |
| `TRUST_PROXY` | Set `true` behind a reverse proxy so client IPs are read from `X-Forwarded-*`. | `false` |
| `JWT_SECRET` | Secret used to sign access tokens. Required when `NODE_ENV=production`; when empty in development an ephemeral per-process secret is generated. | `your-long-random-secret` |
| `JWT_EXPIRES_IN` | Access token lifetime. | `7d` |
| `DB_DIALECT` | `sqlite` (default demo mode) or `postgres`. | `sqlite` |
| `DB_STORAGE` | SQLite file path relative to `server/`, or `:memory:` for a throw-away database. | `data/survey-client-app.sqlite` |
| `DB_LOGGING` | `true` prints SQL statements. | `false` |
| `DB_HOST` | PostgreSQL host (used when `DB_DIALECT=postgres`). | `localhost` |
| `DB_PORT` | PostgreSQL port. | `5432` |
| `DB_NAME` | PostgreSQL database name. | `survey_client_app` |
| `DB_USER` | PostgreSQL user. | `postgres` |
| `DB_PASSWORD` | PostgreSQL password. Required when `DB_DIALECT=postgres`. | `your-database-password` |
| `DB_SSL` | `true` enables SSL for the PostgreSQL connection (managed databases). | `false` |
| `SEED_DEMO_DATA` | `true` inserts example data on startup when the database has no users. | `true` |
| `DEMO_USER_PASSWORD` | Password assigned to every seeded example account. | `ChangeMe123!` |
| `SMTP_HOST` | SMTP host for verification/reset emails. Leave empty to disable outbound email (demo mode). | `smtp.example.com` |
| `SMTP_PORT` | SMTP port. | `587` |
| `SMTP_SECURE` | `true` for implicit TLS (port 465). | `false` |
| `SMTP_USER` | SMTP username. | `your-smtp-user` |
| `SMTP_PASSWORD` | SMTP password or app password. | `your-smtp-password` |
| `MAIL_FROM` | Sender address of outbound emails. | `Survey Client App <no-reply@example.com>` |
| `UPLOAD_DIR` | Directory (relative to `server/`) where uploaded profile images are stored and served under `/Images`. | `uploads` |
| `UPLOAD_MAX_BYTES` | Maximum upload size in bytes. | `5242880` |
| `SWAGGER_ENABLED` | `true` serves Swagger UI at `/api-docs`. | `true` |

---

## Backend Server

### Architecture

- `src/app.js` builds the Express application (`createApp({ db, config, mailer })`) and is reused by `src/server.js`, the tests and the optional serverless entry `api/index.js`.
- Every endpoint lives under `/api/v1` and answers with the envelope `{ "status": 1, "message": "...", "data": ... }` on success and `{ "status": 0, "message": "...", "data": ... }` on failure.
- Soft deletes are implemented with a nullable `deletedAt` column on every business table; list and detail endpoints ignore soft-deleted rows.
- Controllers are thin factories (`src/controllers/*.controller.js`); standard CRUD resources share `crudFactory.js`.
- `src/config/env.js` is the single place where environment variables are read. Generated secrets or real credentials are never committed.

### Database: SQLite demo mode (default) and PostgreSQL

**SQLite (zero configuration).** With `DB_DIALECT` unset the server stores data in `server/data/survey-client-app.sqlite` (ignored by git). Tables are created from the Sequelize models (`sequelize.sync()`) and example data is inserted automatically on the first start when `SEED_DEMO_DATA=true`. Use `DB_STORAGE=:memory:` for a throw-away database (the tests do this).

**PostgreSQL.**

1. Create a database, for example `CREATE DATABASE survey_client_app;`.
2. Set `DB_DIALECT=postgres`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (and `DB_SSL=true` for managed providers) in `server/.env`.
3. Either let the server create the tables on startup (`sequelize.sync()`) or apply the generic example schema manually:

   ```bash
   psql -d survey_client_app -f db/schema.postgres.sql
   ```

4. Run `npm run db:seed` to insert the example data (or set `SEED_DEMO_DATA=false` to start with an empty database).

There is no migration framework in this codebase yet: schema changes are applied with `sequelize.sync()` (no destructive alters) or by updating `db/schema.postgres.sql`. Add a migration tool before evolving a production schema.

### Seed data

`npm run db:seed` (or automatic first-start seeding) inserts neutral example data that mirrors the frontend demo content:

- 9 users: 1 admin (`admin@example.com`) and 8 panelists (`panelist@example.com`, `taylor.brooks@example.com`, ...), all with the password from `DEMO_USER_PASSWORD`.
- Basic profiles for every user, using fictional addresses and phone numbers (`123 Example Street`, `Sample City`, `Example State`, `Sampleland`, `+1 555 0100`).
- 2 countries, 3 states, 4 cities.
- 3 partners, 4 labels, 3 marketing links, 3 redemption modes.
- 5 surveys and one survey blacklist entry.
- 13 profile sections with 3 questions and their options each, plus 2 SEC categories with 3 linked SEC questions.
- 8 rewards, 6 referrals and 5 redemption requests.

`npm run db:reset` recreates the schema and reseeds from scratch; it refuses to run with `NODE_ENV=production` unless `--force` is passed. No production data, user records or credentials are included in this repository.

### API endpoints summary

Interactive documentation: `GET /api-docs` (Swagger UI, generated from `src/docs/swagger.js`). Health check: `GET /health`. Service info: `GET /`.

| Area | Base path | Endpoints implemented by the server |
| --- | --- | --- |
| Auth & users | `/api/v1/auth/user` | `POST /signup`, `POST /login`, `POST /verify-mobile`, `GET /verify-email`, `POST /reset-password`, `POST /Updatenew-password/:token`, `POST /change-password`, `PUT /update-basic-profile/:userId`, `POST /uploadProfile`, `GET /get-user/:id`, `GET /users/:limit`, `GET /list/:limit/:type`, `POST /allPanelist/:limit`, `POST /unSubscribeUser/:userId`, `POST /permanentlyDelete/:userId/:type`, `PUT /deleteActions/:userId/:action`, `GET /respondentProfileOverview/:userId` |
| Countries, states, cities | `/api/v1/country` | CRUD for countries plus `POST /createState`, `POST /createCity`, `GET /getAllStates[/:limit]`, `GET /getAllStatesByCountryId/:countryId/:limit`, `GET /getAllCities[/:limit]`, `GET /getAllCitiesByStateId/:stateId/:limit` |
| Redemption modes | `/api/v1/redemption` | `POST /create`, `PUT /update/:id`, `GET /getAll[/:limit]`, `GET /getOne/:id`, `DELETE /delete/:id` |
| Redemption requests | `/api/v1/redemptionRequest` | CRUD plus `POST /approveRequest`, `POST /rejectRequest`, `GET /getAllByUserId/:userId/:limit` (with point totals and requester contact) |
| Rewards | `/api/v1/rewards` | CRUD plus `GET /getAllByUserId/:userId/:limit` (with point totals and user/survey details) |
| Referrals | `/api/v1/referrals` | CRUD plus `POST /bulkCreateReferrals`, `GET /getAllUserReferrals/:userId/:limit` |
| Partners | `/api/v1/partners` | CRUD (name, description, success/over-quota/disqualified/bad-terminated URLs) |
| Labels | `/api/v1/labels` | CRUD |
| Marketing links | `/api/v1/marketingLinks` | CRUD |
| SEC categories | `/api/v1/sec` | CRUD for categories plus `POST /create-questions`, `GET /get-SecQuestion/:id`, `GET /get-SecQuestions/:secId`, `DELETE /remove-question/:id` |
| Profile management | `/api/v1/profileManagement`, `/api/v1/questions`, `/api/v1/options` | CRUD for profile sections, questions (with nested options) and options; `GET /profileManagement/getOneDetails/:id/:userId`; `GET /questions/getQuestionOptions/:id` |
| Surveys | `/api/v1/surveys` | `POST /create`, `PUT /update/:id`, `GET /getAll[/:limit]`, `GET /getOne/:id` (includes `surveyblacklistentity`), `DELETE /delete/:id` |

Standard CRUD routes are `POST /create`, `PUT /update/:id`, `GET /getAll`, `GET /getAll/:limit`, `GET /getOne/:id` and `DELETE /delete/:id` (soft delete). List endpoints accept `limit` and return the newest records first unless noted otherwise.

### Server API coverage vs frontend contract

The frontend's built-in mock backend (`src/mock/handlers.ts`) implements a wider API than the original backend did. The table below lists the screens/endpoints that the bundled server does **not** implement yet; calling them against the real API returns `404 Endpoint not found`.

| Frontend area | Endpoints not implemented by the server | Reason / next step |
| --- | --- | --- |
| Samples | `/api/v1/samples/*` (CRUD, sample questions) | No sample tables existed in the original backend; add models + controllers. |
| Newsletters | `/api/v1/newsLetters/*` (CRUD, `create-newsletter-sample`) | No newsletter tables existed in the original backend. |
| Messages | `/api/v1/messages/*` (CRUD) | No support-message table existed in the original backend. |
| Survey templates & email schedules | `/api/v1/surveys/*-template*`, `/api/v1/SurveyEmailSchedule/*` | No template/schedule tables or mail job runner in the original backend. |
| Survey details, partner links, panelist assignments, callbacks, dashboards | `GET /surveys/getOneDetails/:id`, `POST /surveys/add-partners`, `POST /surveys/createSurveyPartnerUser`, `GET /surveys/panelist-surveys/:userId`, `GET /surveys/panelist-one-surveys/:id`, `POST /surveys/GetUserOneAssignedSurveyCallback`, `GET /surveys/adminRespondentDashboardWeb`, `GET /surveys/userRespondentDashboardWeb/:userId`, `GET /surveys/getAllPartnerUsers` | Requires survey assignment, partner-link and reporting tables; the server only stores survey definitions. |
| Profile responses | `POST /profileManagement/createUserProfiles`, saved answers in `getOneDetails` / `respondentProfileOverview`, `GET /auth/user/panelistProfile/:userId` | No user-response table existed in the original backend; these endpoints return empty `response: {}` and 0% completion. |
| Notifications, device tokens | `GET /auth/user/userNotifications/:userId`, `POST /auth/user/updateDeviceToken` | Push notifications are optional and not part of the server. |
| Country helpers | `POST /country/sortnumber-check`, `GET /country/getAllStatesAndCitiesByZipCode/:zipCode/:limit` | Depends on a postal-code dataset that is not bundled. |

Other contract notes:

- **Tokens in the frontend**: the frontend Axios instance does not attach the JWT to requests yet. Server routes therefore stay open by default, like the original backend. Set `AUTH_REQUIRED=true` only after adding an `Authorization: Bearer <token>` request interceptor in the frontend.
- **Mobile verification**: `POST /verify-mobile` marks the phone number as confirmed in demo mode without sending or checking an SMS code (no SMS provider is integrated). Do not treat it as real verification.
- **Email links**: with SMTP configured, verification and reset links point to `APP_BASE_URL`. Without SMTP the mailer logs that the message was skipped; registration still succeeds.
- **Original backend defects fixed during the merge**: HTTPS certificate files were read from a hard-coded server path (server now speaks plain HTTP behind your proxy/load balancer), controllers wrote `deletedAt` as a query option instead of a `where` filter, boolean redemption-mode flags were validated as strings, state/city creation checked the wrong parent table, question details spread a Sequelize instance instead of plain data, and password reset referenced a missing mail method. Responses now return `404` envelopes for missing records and hide credential fields (`passwordHash`, `securityStamp`, reset tokens) everywhere.

---

## Testing & Verification

Frontend (repository root):

```bash
npm install
npm run typecheck
npm test          # Vitest: demo backend + CSV parser (10 tests)
npm run build
```

Server (`server/`):

```bash
npm install
npm run lint      # ESLint 9
npm test          # Node test runner + Supertest against in-memory SQLite (19 tests)
node scripts/smoke.js http://localhost:9000   # optional: 61 checks against a running server
```

The smoke script expects the seeded demo accounts (override the password with the second argument if `DEMO_USER_PASSWORD` differs). It creates a few temporary records (label, survey, question, redemption mode, user) in the target database, so point it at a development or demo instance only.

---

## Deployment on Vercel

### Frontend (existing deployment – unchanged)

The repository root is still a static Vite build and deploys on the **Vercel Hobby** plan as-is (no server, no secrets, no functions). The root `vercel.json` and frontend build are unchanged by the server merge; files under `server/` are not part of the Vite build.

1. Push the repository to GitHub (the project does not create or push remotes by itself).
2. In Vercel, choose **Add New → Project** and import the repository.
3. Use these settings (also declared in `vercel.json`):

| Setting | Value |
| --- | --- |
| Framework Preset | **Vite** |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js Version | 20.x or 22.x |

4. Environment variables: **none required**. Without any variables the deployment starts in demo mode with sample data. Optionally add the `VITE_*` variables from the table above to connect a real backend (set `VITE_DEMO_MODE=false` and `VITE_API_BASE_URL`).
5. Click **Deploy**. `vercel.json` rewrites unknown paths to `index.html`; the app uses hash routing (`/#/auth/login`), so deep links work without extra server configuration.

### Manual Vercel CLI deployment (optional)

```bash
npm run build
npx vercel --prod
```

### Backend hosting (optional)

The API server is a long-running Node process. Host it separately from the static frontend — for example on a Node-capable PaaS/container host with a PostgreSQL database — and point `VITE_API_BASE_URL` at it.

A starting point for **Vercel Functions** is included under `server/`:

- `server/api/index.js` exports the Express app as a serverless handler (lazily syncs the database and seeds an empty database).
- `server/vercel.json` rewrites all paths to that function.
- Create a **separate** Vercel project with Root Directory set to `server/`, add `DB_DIALECT=postgres` plus the `DB_*` variables and `JWT_SECRET`, and set `CORS_ORIGINS` to the frontend origin. SQLite is not suitable there because the serverless filesystem is read-only/ephemeral.
- This serverless setup is provided as an optional starting point; it has only been exercised locally through the exported handler, not against a live Vercel deployment. The frontend's root project does not depend on it.

---

## Limitations & Notes

### Frontend
- **Demo data is in-memory**: creations/edits made in demo mode are not persisted across page reloads and never leave the browser.
- **Demo auth is not security**: any password is accepted in demo mode; the token is a static placeholder. A real backend must perform authentication and authorization.
- **Uploads**: file inputs (profile photo, CSV import) are validated client-side; demo mode does not store uploaded files. With the real API, profile images are saved in `UPLOAD_DIR` and served from `/Images`; configure `VITE_STATIC_BASE_URL` if the API runs on another origin.
- **Push notifications** require your own Firebase project and VAPID key; service worker setup is intentionally not bundled.
- **Legal pages** (Terms, Privacy Policy) and contact details are generic placeholders and must be replaced with reviewed content before production use.
- **Legacy code**: several older screens are written in JavaScript (transpiled by Vite without type-checking); TypeScript files are checked with `npm run typecheck`, which passes. A few panels still contain commented-out legacy markup and `console.log` statements.
- **Rich text**: Newsletter and survey template editors use React Quill. Lists export as CSV (UTF-8, opens in Excel).
- **External CDNs**: Google Fonts, Material Icons, Font Awesome 4 and jQuery Confirm CSS are loaded from CDNs in `index.html`; self-host them if you need a fully offline/CSP-restricted deployment.
- **Browser support**: modern evergreen browsers.

### Backend
- **Partial API coverage**: the server covers authentication, panelists, master data, surveys, questions/profile sections, SEC categories, rewards, referrals and redemptions. Samples, newsletters, messages, survey templates, email schedules, survey assignments/dashboards and saved profile answers are not implemented (see the coverage table above).
- **No migration framework**: tables are created with `sequelize.sync()` or `db/schema.postgres.sql`.
- **Route protection is opt-in**: `AUTH_REQUIRED=false` by default because the bundled frontend does not send the JWT yet; there is no per-role authorization (admin vs panelist) inside the API.
- **Same-origin uploads**: `/Images` static hosting serves files from `UPLOAD_DIR`; use object storage and a CDN for production scale.
- **Mobile verification and password-reset/verification emails** depend on external providers (SMS is not integrated; SMTP is optional).
- **Serverless**: the Vercel function entry is experimental and requires PostgreSQL.

---

## License & Attribution

- **Project license**: `UNLICENSED` (private). The original repository did not include a license file; add one before distributing publicly.
- **UI foundation**: dashboard layout, JSS theme files and card/grid components are derived from [Material Dashboard React](https://github.com/creativetimofficial/material-dashboard-react) by Creative Tim, distributed under the MIT License (copyright notices preserved in source files where present).
- **Third-party libraries** (MIT/BSD/Apache-2.0): React, React Router, Redux, Redux Form, Redux Persist, Material-UI, React-Bootstrap, Bootstrap 4, Axios, Lodash, Moment.js, Font Awesome (icons CC BY 4.0, code MIT), React Select, React Quill, Perfect Scrollbar, Firebase JS SDK, Vitest, Vite; server: Express, Sequelize, SQLite, PostgreSQL (`pg`), bcryptjs, jsonwebtoken, express-validator, cors, dotenv, multer, nodemailer, swagger-ui-express, Supertest, ESLint.
- **Fonts and icons**: Google Fonts (Roboto, Poppins, Muli, Playfair Display, Open Sans) and Material Icons via Google Fonts; Font Awesome 4 CSS from cdnjs.
- Company names, people, emails, phone numbers, addresses and URLs in the app, the seed data and the documentation are fictional sample data (`example.com`, “Alex Morgan”, “Jordan Lee”, “123 Example Street, Sample City”, “+1 555 0100”).
- The API server was consolidated from an earlier internal backend repository. Certificates, private keys, logs, production configuration and real user data from that repository were intentionally excluded during the merge.
