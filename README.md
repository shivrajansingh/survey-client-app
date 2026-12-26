# Survey Client App

Survey Client App is a single-page web portal for running an online survey panel. It combines two workspaces in one React application:

- **Admin workspace** – manage surveys, panelists, samples, newsletters, rewards, redemptions, referrals, partners and master data (countries, states, cities, profile sections, SEC questions, labels, marketing links).
- **Panelist workspace** – allows panel members to complete their profile, take assigned surveys, track reward points, request redemptions, invite friends and manage account settings.

The app ships with a built-in **demo backend** (mock data + demo login) so it builds, runs and can be deployed without any API keys, database or secrets. Point it at a real REST API later through environment variables.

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
- CSV export for list views and CSV import for bulk referrals.
- Responsive layout, hash-based routing, Redux state with persistence.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | React 17 + TypeScript |
| Build tool | Vite 6 |
| Routing | React Router 5 (hash router) |
| State | Redux, Redux Thunk, Redux Persist, Redux Form |
| UI | Material-UI 4, React-Bootstrap 1 (Bootstrap 4), custom SCSS/CSS |
| Charts / icons | Font Awesome 5 (React), Material Icons |
| HTTP | Axios (plus `fetch` for a few legacy calls) |
| Forms / editors | React Select, React Quill |
| Utilities | Moment.js, Lodash, classnames, Perfect Scrollbar |
| Optional | Firebase Cloud Messaging (push notifications) |
| Tests | Vitest |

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
├─ .env.example               # Environment variable template (placeholders only)
├─ vercel.json                # Vercel build and SPA rewrite configuration
└─ vite.config.ts
```

---

## Prerequisites

- **Node.js 20.19+** (or 22+; tested with Node 26)
- **npm 10+**
- A modern browser

No Python, database or backend is required to run the demo.

---

## Getting Started

```bash
npm install
npm run dev
```

Open the printed URL (default `http://localhost:5173`).

### Demo login

When demo mode is active, no backend is contacted. Use any password.

| Workspace | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | any value |
| Panelist | `panelist@example.com` | any value |

Any email containing `panelist` (or matching a mock panelist such as `taylor.brooks@example.com`) signs in to the panelist workspace; any other email signs in as an admin. The Help page and the login screen also show the demo credentials while demo mode is active.

Example demo data includes 5 surveys, 8 panelists, rewards, redemption requests, referrals, 13 profile sections with questions, samples, SEC categories, newsletters, messages, templates and email schedules. Changes made in the UI are kept in memory for the current browser session only and reset on reload.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` / `npm start` | Start the Vite development server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Vitest unit tests (demo backend + CSV parser) |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) – passes with zero errors |

---

## Environment Setup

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

---

## Backend API Contract (for real deployments)

The frontend expects a REST API under `/api/v1` (see `src/Utils/urls.tsx` for the complete path list). Response envelope: `{ "status": 1, "message": "success", "data": ... }`.

| Area | Base path | Used for |
| --- | --- | --- |
| Auth & users | `/api/v1/auth/user` | Login, signup, email/mobile verification, basic profile, panelist lists, notifications, device tokens |
| Referrals | `/api/v1/referrals` | List, per-user list, create, bulk create |
| Rewards | `/api/v1/rewards` | Admin reward list, per-user rewards |
| Redemption requests | `/api/v1/redemptionRequest` | List, per-user list, create, approve, reject |
| Redemption modes | `/api/v1/redemption` | CRUD |
| Countries / states / cities | `/api/v1/country` | CRUD and cascading lookups |
| Partners | `/api/v1/partners` | CRUD |
| Labels | `/api/v1/labels` | CRUD |
| Marketing links | `/api/v1/marketingLinks` | CRUD |
| SEC categories | `/api/v1/sec` | CRUD and SEC questions |
| Samples | `/api/v1/samples` | CRUD and sample questions |
| Profile management | `/api/v1/profileManagement`, `/api/v1/questions`, `/api/v1/options` | Profile sections, questions, options, user responses |
| Surveys | `/api/v1/surveys` | CRUD, details, templates, partner links, dashboards, panelist surveys, callbacks |
| Email schedules | `/api/v1/SurveyEmailSchedule` | CRUD and "send now" |
| Newsletters | `/api/v1/newsLetters` | CRUD and sample creation |
| Messages | `/api/v1/messages` | CRUD |

In demo mode these routes are implemented in `src/mock/handlers.ts` and act as executable documentation for request/response shapes.

---

## Deployment on Vercel

The repository is a static Vite build and deploys on the **Vercel Hobby** plan as-is (no server, no secrets, no functions).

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

---

## Limitations & Notes

- **Demo data is in-memory**: creations/edits made in demo mode are not persisted across page reloads and never leave the browser.
- **Demo auth is not security**: any password is accepted in demo mode; the token is a static placeholder. A real backend must perform authentication and authorization.
- **Uploads**: file inputs (profile photo, CSV import) are validated client-side; demo mode does not store uploaded files.
- **Push notifications** require your own Firebase project and VAPID key; service worker setup is intentionally not bundled.
- **Legal pages** (Terms, Privacy Policy) and contact details are generic placeholders and must be replaced with reviewed content before production use.
- **Legacy code**: several older screens are written in JavaScript (transpiled by Vite without type-checking); TypeScript files are checked with `npm run typecheck`, which passes. A few panels still contain commented-out legacy markup and `console.log` statements.
- **Rich text**: Newsletter and survey template editors use React Quill. Lists export as CSV (UTF-8, opens in Excel).
- **External CDNs**: Google Fonts, Material Icons, Font Awesome 4 and jQuery Confirm CSS are loaded from CDNs in `index.html`; self-host them if you need a fully offline/CSP-restricted deployment.
- **Browser support**: modern evergreen browsers.

---

## License & Attribution

- **Project license**: `UNLICENSED` (private). The original repository did not include a license file; add one before distributing publicly.
- **UI foundation**: dashboard layout, JSS theme files and card/grid components are derived from [Material Dashboard React](https://github.com/creativetimofficial/material-dashboard-react) by Creative Tim, distributed under the MIT License (copyright notices preserved in source files where present).
- **Third-party libraries** (MIT/BSD/Apache-2.0): React, React Router, Redux, Redux Form, Redux Persist, Material-UI, React-Bootstrap, Bootstrap 4, Axios, Lodash, Moment.js, Font Awesome (icons CC BY 4.0, code MIT), React Select, React Quill, Perfect Scrollbar, Firebase JS SDK, Vitest, Vite.
- **Fonts and icons**: Google Fonts (Roboto, Poppins, Muli, Playfair Display, Open Sans) and Material Icons via Google Fonts; Font Awesome 4 CSS from cdnjs.
- Company names, people, emails, phone numbers, addresses and URLs in the app are fictional sample data (`example.com`, “Alex Morgan”, “Jordan Lee”, “123 Example Street, Sample City”, “+1 555 0100”).
