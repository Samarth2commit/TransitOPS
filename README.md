# TransitOPS

Smart Transport Operations Platform: dispatch trips, assign a driver and truck, verify by QR, notify by **email and WhatsApp**, track delivery, and bill the trip.

- **Frontend:** React 19 + Vite + Tailwind, "Midnight Harbor" theme (navy/jade), mobile drawer navigation, reduced-motion aware.
- **Backend:** Node/Express (`backend/`) verifies the Firebase Google sign-in and forwards fleet actions to Google Apps Script.
- **Data store:** a Google Sheet (tab `TransitOPS`), written only through Apps Script with a lock and revision check.
- **Messaging:** Gmail (`MailApp`) and Twilio WhatsApp, sent from Apps Script; delivery status can be refreshed from Twilio.
- **Auth:** Google sign-in via Firebase. Fleet Managers are listed in `MANAGER_EMAILS`; other people are given a role inside the app.

## Roles

| Role | Can do |
|---|---|
| Fleet Manager | Everything except the driver actions: vehicles, drivers, dispatch, roles |
| Driver | Own trips only: accept / reject, check in, inspect, proof of delivery, claims, signals |
| Safety Officer | Service plans, documents, maintenance logs, driver suspension |
| Financial Analyst | Terms, detention, claims, invoices, payments, reminders, expenses, fuel review |

Permissions are enforced in `apps-script/storage.gs` (`permitted()`), not only in the UI.

## Workflow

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

## Quick start

```bash
npm run setup      # installs root, backend and frontend
npm test           # builds the Apps Script bundle and runs all tests
npm run review     # frontend demo mode on http://localhost:3001 (no Google or Sheet needed)
```

Real run: copy `backend/.env.example` to `backend/.env`, fill it in, then `npm start`. Frontend: `npm run dev --prefix frontend`.
Full account setup (Sheet, Apps Script, Twilio, Firebase) is in [`docs/SAM_MANUAL_SETUP.md`](docs/SAM_MANUAL_SETUP.md); tick items off in [`docs/SAM_CHECKLIST.csv`](docs/SAM_CHECKLIST.csv).

## Repo map

| Path | What |
|---|---|
| `frontend/src/pages` | Dashboard, Operations, Trips, Vehicles, Drivers, Driver (mobile), Fuel, Maintenance, Analytics, Alerts, QR scanner, public Tracking |
| `frontend/src/domain` | Shared fleet rules (`fleet.js`, `operations.js`), also bundled into Apps Script |
| `backend/src` | Express app, auth middleware, `fleetRoutes.js` bridge to Sheets |
| `apps-script/` | `storage.gs`, `messages.gs`; `npm run build:script` generates `Code.gs` (git-ignored) |
| `database/migrations` | Earlier Supabase schema (legacy path) |
| `scripts/`, `tests/` | Release/demo checks and the Node test suite |

## Environment

`backend/.env`: `PORT`, `FIREBASE_PROJECT_ID`, `MANAGER_EMAILS` (comma-separated), `SHEETS_URL` (the Apps Script `/exec` URL), `SHEETS_SECRET` (32+ chars, same as the Script Property), optional `FRONTEND_ORIGIN` for CORS.
`frontend/.env`: `VITE_API_URL`, `VITE_FIREBASE_*` (defaults point at the `transitops-faa17` project).
Never commit `.env` or `Code.gs`; both are git-ignored.

## Known gaps

- `backend/src/services/notificationService.js` and the Supabase/Mistral config are from the first implementation; live notifications now go through Apps Script.
- WhatsApp sandbox only reaches phones that joined it; production needs an approved Twilio sender and templates.
- Inbound WhatsApp replies do not update trips.
- Email uses the deploying Google account's daily quota (about 100/day on free Gmail).
