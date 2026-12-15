# TransitOPS

**Presenting TransitOPS?** [Open DEMO.READ.md](DEMO.READ.md) for the one-minute introduction, Trip 104 dispatch story and Trip 105 operations demo. Try approving a fuel claim, checking the driver balance, attaching delivery evidence and collecting an invoice.

TransitOPS pairs a licensed driver and a suitable truck with a load, verifies departure by QR, and records delivery, costs and alerts. The current version is a **local demonstration** with fictional fleet records and Google sign-in disabled.

## Run on Windows

Use PowerShell at the repository root. On a fresh checkout with Node and npm, run `npm.cmd run setup` once to install the locked dependencies. This replaces installed dependencies. Start the local demo with the following command.

```powershell
npm.cmd run review
```

Open [TransitOPS](http://localhost:3001/) and select **Explore local demo**. Choose **Assignment blocked** to correct Trip 104, or try **Driver view** on the already assigned Trip 105. Use **Feedback** to copy a note. No account, API or messaging service is needed. Keep all sample entries fictional.

The [review desk](http://localhost:3001/review) includes a desktop and phone preview, a manual checklist and the most recent local check report. In a second terminal, `npm.cmd run phase1:check` runs all ten checks, including 45 tests. The optional API health panel uses `npm.cmd start` on port 5050. The ordinary app build in `frontend/build` and the legacy `frontend/dist` are separate from the demo.

## Prepare a demo locally

```powershell
npm.cmd run release:check
npm.cmd run test:browser
node scripts/walkthrough.mjs
```

These commands build and inspect the sample client, test it in installed Chrome at 1366 and 390 px and generate a [10-step offline walkthrough](output/visuals/transitops-walkthrough.html). The [file list and SHA-256 hashes](output/visuals/demo-manifest.json) describe the HTML, JS, CSS and local OCR data that could be shared later. The browser run also generates a [sample fuel slip](output/visuals/sample-receipt.png) and tests the built demo offline. Nothing is uploaded. The walkthrough and manifest are generated locally and excluded from version control. See the [release notes](docs/implementation.md#future-public-demo) before sharing.

## Project notes

- [Try the dispatcher and driver workflow](docs/learn.md)
- [Read the engineering story](docs/storytelling.md) and [explore the calculations](docs/facts.md)
- [Inspect implementation and test coverage](docs/implementation.md)
- [Check the handoff and remaining verification](PROJECT_HANDOFF.md)
- [AI context](docs/ai-context.md) and [review skill](skills/transitops-review/SKILL.md)

---

## Architecture and real setup

There are two deploy paths. **Cloudflare Worker + D1** (`cloudflare/`, Gmail API, Meta WhatsApp Cloud API) is the current one. **Express + Apps Script + Google Sheet + Twilio** is the alternative. [`docs/SAM_MANUAL_SETUP.md`](docs/SAM_MANUAL_SETUP.md) covers both; the sections below describe the Apps Script path in detail.
Smart Transport Operations Platform: dispatch trips, assign a driver and truck, verify by QR, notify by **email and WhatsApp**, track delivery, and bill the trip.

- **Frontend:** React 19 + Vite + Tailwind, "Midnight Harbor" theme (navy/jade), mobile drawer navigation, reduced-motion aware.
- **Backend:** Node/Express (`backend/`) verifies the Firebase Google sign-in and forwards fleet actions to Google Apps Script.
- **Data store:** a Google Sheet (tab `TransitOPS`), written only through Apps Script with a lock and revision check.
- **Messaging:** Gmail (`MailApp`) and Twilio WhatsApp, sent from Apps Script; delivery status can be refreshed from Twilio.
- **Auth:** Google sign-in via Firebase. Fleet Managers are listed in `MANAGER_EMAILS`; other people are given a role inside the app.

### Roles

| Role | Can do |
|---|---|
| Fleet Manager | Everything except the driver actions: vehicles, drivers, dispatch, roles |
| Driver | Own trips only: accept / reject, check in, inspect, proof of delivery, claims, signals |
| Safety Officer | Service plans, documents, maintenance logs, driver suspension |
| Financial Analyst | Terms, detention, claims, invoices, payments, reminders, expenses, fuel review |

Permissions are enforced in `apps-script/storage.gs` (`permitted()`), not only in the UI.

### Workflow

```mermaid
flowchart LR
  M[Fleet Manager dispatches trip] --> A[Express API checks Google token]
  A --> S[Apps Script locks Sheet and saves revision]
  S --> E[Email to driver]
  S --> W[WhatsApp via Twilio]
  W --> D[Driver accepts, checks in, delivers with proof]
  D --> S
  S --> F[Finance invoices and tracks payment]
  S --> C[Customer sees shipment milestones via share link]
```

### Quick start

```bash
npm run setup      # installs root, backend and frontend
npm test           # builds the Apps Script bundle and runs all tests
npm run review     # frontend demo mode on http://localhost:3001 (no Google or Sheet needed)
```

Real run: copy `backend/.env.example` to `backend/.env`, fill it in, then `npm start`. Frontend: `npm run dev --prefix frontend`.
Full account setup (Sheet, Apps Script, Twilio, Firebase) is in [`docs/SAM_MANUAL_SETUP.md`](docs/SAM_MANUAL_SETUP.md); tick items off in [`docs/SAM_CHECKLIST.csv`](docs/SAM_CHECKLIST.csv).

### Repo map

| Path | What |
|---|---|
| `frontend/src/pages` | Dashboard, Operations, Trips, Vehicles, Drivers, Driver (mobile), Fuel, Maintenance, Analytics, Alerts, QR scanner, public Tracking |
| `frontend/src/domain` | Shared fleet rules (`fleet.js`, `operations.js`), also bundled into Apps Script |
| `backend/src` | Express app, auth middleware, `fleetRoutes.js` bridge to Sheets |
| `apps-script/` | `storage.gs`, `messages.gs`; `npm run build:script` generates `Code.gs` (git-ignored) |
| `database/migrations` | Earlier Supabase schema (legacy path) |
| `scripts/`, `tests/` | Release/demo checks and the Node test suite |

### Environment

`backend/.env`: `PORT`, `FIREBASE_PROJECT_ID`, `MANAGER_EMAILS` (comma-separated), `SHEETS_URL` (the Apps Script `/exec` URL), `SHEETS_SECRET` (32+ chars, same as the Script Property), optional `FRONTEND_ORIGIN` for CORS.
`frontend/.env`: `VITE_API_URL`, `VITE_FIREBASE_*` (defaults point at the `transitops-5aa35` project).
Never commit `.env` or `Code.gs`; both are git-ignored.

### Known gaps

- `backend/src/services/notificationService.js` and the Supabase/Mistral config are from the first implementation; live notifications now go through Apps Script.
- WhatsApp sandbox only reaches phones that joined it; production needs an approved Twilio sender and templates.
- Inbound WhatsApp replies do not update trips.
- Email uses the deploying Google account's daily quota (about 100/day on free Gmail).
