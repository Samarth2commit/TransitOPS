# AI context for TransitOPS

Start each session by reading [the current handoff](../PROJECT_HANDOFF.md), the latest user request and `git status --short --branch`. The working repository is `D:\Transitops\TransitOPS`. The separate OneDrive discussion folder holds the interview worksheet. It is not the active checkout.

## Product and collaboration

The current decision is a local-only demonstration on [localhost port 3001](http://localhost:3001/) using fictional records. Keep Google disabled, the personal account private and all external messages off. Public sharing is deferred until the user asks to post or gather suggestions. The local rehearsal is `npm.cmd run release:check`. It never uploads files. They want to learn the trade-offs and manually review each iteration. Explain the next concrete action and its purpose, keep the five-phase status current, and separate observed results from proposals.

The original project thread ends in `90bc512e91b1`. The worksheet thread ends in `10dca8ebe1ea`. Its `TransitOPS_Deep_Discussion_and_UI_Worksheet.pdf` lives in the OneDrive project folder under `output/pdf`. Page 2 is the short interview. Pages 3–4 show concepts. Pages 15–17 contain the testing and handoff guidance. The discovery answers in the thread ending in `b562-ab0b57478cb3` define the seven-stage workflow. The newer local-only decision supersedes the original public release request. The first manual exercise is Trip 104 in [the review desk](http://localhost:3001/review).

## Where behavior lives

| Area | Start here | Responsibility |
| --- | --- | --- |
| Login | `frontend/src/context/AuthContext.jsx`, `frontend/src/domain/session.js` | Google observer, explicit preview role, cancellation and sign-out |
| Authorization | `backend/src/middleware/authMiddleware.js` | Verify identity, provider, email and bootstrap manager list. The Sheets worker checks assigned roles. |
| Fleet state | `frontend/src/context/FleetContext.jsx` | Wait for a confirmed update, retain forms on errors and show status |
| Fleet rules | `frontend/src/domain/fleet.js`, `dispatch.js` | Validation, scoring, resource assignment and activity history |
| Demo | `frontend/src/domain/demo.js` | Browser-only data and sample reset |
| Driver | `frontend/src/pages/Driver.jsx`, `QRScanner.jsx` | Parking, acceptance, QR image or camera, delivery |
| Operations | `frontend/src/domain/operations.js`, `insights.js`, `frontend/src/pages/Operations.jsx`, `Accounts.jsx`, `Tracking.jsx` | Trip ledger, returns, proof, portal, documents, health and reporting |
| Operations verification | `tests/operations.test.mjs`, `tests/sheets.test.mjs`, `scripts/operations-browser.mjs` | Rules, simulated worker and the Trip 105 Chrome journey |
| Release | `scripts/check-demo.mjs`, `scripts/demo-manifest.mjs`, `scripts/rehearse-demo.mjs`, `scripts/browser-check.mjs` | Inspect the sample client locally and run isolated Chrome tests |
| Shared store | `backend/src/routes/fleetRoutes.js`, `apps-script/storage.gs` | Authenticated relay, locking, revision checks and record persistence |
| Messages | `apps-script/messages.gs`, `frontend/src/pages/Alerts.jsx` | Email submission, WhatsApp send and status refresh |
| Review | `frontend/src/review`, `scripts/phase-one-check.mjs` | Live preview, operator checklist and measured command results |

## Working agreement

Use [the project skill](../skills/transitops-review/SKILL.md) by path for local checks. It is stored in the repo. No global installation is required to read it. Use the bundled PDF skill for worksheet review, computer-use for visual browser testing when available and skill-creator for maintaining this review routine. Use Node tests and the installed Oxlint for deterministic checks. PyYAML was installed in a temporary folder only for skill validation.

Leave the human checklist for the reviewer. Keep credentials in the backend environment or Google Script Properties. The reviewed flow does not need Supabase or Mistral. The legacy backend routes remain conditional on Supabase configuration. Avoid switching data sources mid-task. Confirm recipient, cost and authorization before any real external message.

After each meaningful change update `PROJECT_HANDOFF.md` with evidence, `implementation.md` with the changed steps, `storytelling.md` with the decision and `learn.md` and `facts.md` with reproducible observations. Record the next manual action in the review page when it changes. Link to the current report instead of inventing a completion percentage.
