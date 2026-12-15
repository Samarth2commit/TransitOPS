# Implementation and verification

The December 15, 2026 delivery is a local demo. Use [the review desk](http://localhost:3001/review) with the [Windows startup instructions](../README.md). For a repeatable operator exercise, start with [Trip 104](learn.md). The deadline is 11:30 AM IST. Public hosting has been deferred.

## Changes by phase

| Phase | Change | How to verify it |
| --- | --- | --- |
| Foundation | A fresh tab starts signed out. Review mode uses DemoProvider and excludes Google. The normal app keeps the verified identity path. | Enter the demo, reload and sign out. Test Google cancellation with simulated provider calls. |
| Interface | Urgent actions lead to the affected records. The map draws local corridors. Driver view shows parking, route, actions and directions. | Compare desktop and phone widths. Select another truck, pause, and open an exception. |
| Dispatch | The shared rules validate load, vehicle, licence and driver at each relevant step. Assignment prevents double booking, acceptance reserves and a matching QR starts the trip. | Run the lifecycle and conflict tests, then use an assigned image in Chrome. |
| Integrations | Team roles, scoped reads, unread state and notification history persist through the worker. External messages are opt-in. | Run the worker simulation against generated Code.gs. Real delivery and Google services remain untested. |
| Release | A checked browser-only build, SHA-256 file list and standalone walkthrough can be reviewed without a host. | Run the release and browser checks below. No public URL exists. |

## Verification commands

The [presenter’s guide](../DEMO.READ.md) separates a public sample release from a private pilot. On December 15, both guided journeys were also tested directly on the running review site, including reset and sign-out in separate Chrome contexts.

Run `npm.cmd run phase1:check` to refresh `scripts/.phase-one.json` for the desk. This file may contain local paths. The runner executes the following groups in sequence.

| Command | Scope |
| --- | --- |
| `npm test --prefix backend` | 3 API and identity tests |
| `node --test tests/session.test.mjs` | 3 session tests |
| `node --test frontend/test/screens.test.mjs` | 6 rendered React screen tests |
| `node --test tests/fleet.test.mjs` | 9 fleet and workflow tests |
| `node --test tests/operations.test.mjs` | 16 tests for Operations rules, driver languages and reports |
| `npm run build:script` | Regenerate Apps Script from the shared fleet rules, storage and messaging sources |
| `node --test tests/sheets.test.mjs` | 8 simulated worker tests covering revisions, roles, messages, claim approvals, delivery proof, tracking and document renewal |
| `npm run build --prefix frontend` | Normal application build in `frontend/build` |
| `npm run release:check` | Demo-only compilation, file validation and local manifest |
| `npm run lint --prefix frontend` | Oxlint fails the command on errors or warnings |

Run `npm.cmd run test:browser` separately after the release check. It uses Playwright with installed Chrome and a temporary loopback server. An isolated context at each size exercises the full trip, reload, QR handling, analytics, team roles, alerts and sign-out. It checks for horizontal overflow and unexpected network requests. It does not open directions, sign in or access a physical camera. Run `node scripts/walkthrough.mjs` to build a self-contained tour from those screenshots.

The Trip 105 Chrome journey exercises all nine Operations tabs. It uses simulated AI and local speech APIs at desktop width and checks the unavailable-device fallback at phone width. The print check inspects the selected record and heading. Browser code processes test images, a drawn signature and an English fuel slip. The compiled run waits for service worker control, disconnects, reloads and checks that inspections persist. The development server has no offline worker.

After building, run `node scripts/browser-check.mjs --operations` for the new journey alone. Use `npm.cmd run test:browser -- http://localhost:3001` for both journeys against the running development site. Screenshots and the sample receipt are under `output/visuals`. The browser results are separate from the 45 tests in the ten-command report.

## How data moves

The demo stores sample records in local storage and the active role in tab storage. A newer revision rejects an old edit. Browsers with Web Locks can serialize writes across tabs. The demo shares no records between machines.

The separate private application verifies the Google identity in Express. A manager on the server list can start the team. The worker checks the account and action under a script lock. A driver is limited to their own trips and in-app records. Safety staff handle service and suspension. Finance staff handle costs and fuel. Both staff roles can read wider operational records, so review data access before any real rollout.

At departure the server checks the trip, vehicle and issued code, records verification and departure together, then retires the code. The manager must issue the QR to the assigned truck. A matching image alone cannot establish physical presence. Delivery keeps the resources booked until the manager closes the trip. A rejected or cancelled assignment releases them before departure.

The worker saves the trip and pending records before submitting enabled assignment, departure and completion messages to the driver. It stores provider results separately. A timeout can leave the result uncertain. Refresh before retrying. WhatsApp status is checked on demand. The worker rewrites a snapshot under a lock and is intended for a small fleet. Simultaneous live Google requests still need testing.

## Future public demo

1. Run `npm.cmd run release:check`. Inspect `output/visuals/demo-manifest.json` and the corresponding files in `frontend/review-build`. The manifest covers HTML, CSS, JavaScript, the offline worker and compressed English OCR data. Static routing settings are separate. Never upload the project directory, normal build, backend, environment files, private output or developer report.
2. Run the local browser test. Rehearse the feedback path. Check the built files and screen content for private details. The automated checks search for known integration strings, unexpected files, non-sample addresses and a missing connection restriction. Manual review still matters.
3. Leave publishing off until Samarth requests a release and approves the destination and files. Recheck the host’s free terms, expiry, removal process and SPA routing then. An optional Here Now uploader requires a separate explicit `--publish` argument and compares the current assets with the last local manifest. It has not been verified against a live host. Keep any owner link in the ignored `output/private` folder.
4. After an authorized upload, test the URL and direct routes in a clean browser, including reload, sample reset and sign-out. Record the address, deployed version and expiry. Remove the release or restore the previous checked bundle if the review fails. Google, Sheets and live messages are separate decisions.

## Configuration for a later live test

These steps apply only to an authorized private setup. Leave them off for the demo.

1. Retain the existing `backend/.env` and use `backend/.env.example` as a list of keys. Set `MANAGER_EMAILS` to approved comma-separated addresses. Keep `FIREBASE_PROJECT_ID` aligned with the Firebase web app. Enable Google and authorize the exact host you use. The proxy uses port 5050 by default. Use `VITE_API_URL` only for a separate API origin and set `FRONTEND_ORIGIN` on that API.
2. Generate `apps-script/Code.gs`. Copy its contents into a dedicated Apps Script project and create an empty private test Sheet. Set Script Properties `SHEET_ID` and `SHEETS_SECRET`. Use the same randomly generated secret of at least 32 characters on the server. Never put it in `VITE_*` variables.
3. Run `setup()` in Apps Script. Deploy the worker with access appropriate for a server POST. The relay expects a Google `/exec` endpoint accessible to it. Review the account permissions before publishing. Store this endpoint as `SHEETS_URL` in the backend and restart. Keep the data sheet private. Use the app to edit records because column F contains canonical JSON.
4. Leave external messaging off for initial checks. For an approved test, configure `ENABLE_EMAIL` or `ENABLE_WHATSAPP` as `true` in Script Properties. WhatsApp also needs `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_WHATSAPP_FROM` as a number with country code. Confirm test contact consent, service availability and cost first. The driver’s WhatsApp checkbox must be selected.
5. Check the Sheet, the inbox and the provider record independently. The UI can request a fresh WhatsApp status. Driver acceptance is recorded separately. Automatic provider callbacks are outside this implementation. Keep the sample client separate from private operations.
