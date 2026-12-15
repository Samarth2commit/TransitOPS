# Manual setup for Sam — Sheets, Email, WhatsApp, Sign-in

These steps need account logins, so they are done by hand. About 60 minutes. Track progress in `SAM_CHECKLIST.csv`.

## 0. Build the Apps Script bundle

```bash
npm run setup
npm run build:script     # creates apps-script/Code.gs (git-ignored)
```

## 1. Google Sheet

1. sheets.new → name it `TransitOPS Data`.
2. Copy the Sheet ID from the URL (`/d/<THIS PART>/edit`).

## 2. Apps Script

1. In the Sheet: **Extensions → Apps Script**. Delete the default file, paste the whole of `apps-script/Code.gs`, save.
2. **Project Settings (gear) → Script properties**, add:

| Property | Value |
|---|---|
| `SHEET_ID` | the ID from step 1 |
| `SHEETS_SECRET` | random string, **32+ characters** (the app refuses shorter) |
| `ENABLE_EMAIL` | `true` to send email |
| `ENABLE_WHATSAPP` | `true` to send WhatsApp (needs the three Twilio rows) |
| `TWILIO_ACCOUNT_SID` | from Twilio (Part 3) |
| `TWILIO_AUTH_TOKEN` | from Twilio |
| `TWILIO_WHATSAPP_FROM` | number only, e.g. `+14155238886` (the code adds `whatsapp:`) |

3. Pick function **setup** → **Run**, approve permissions (Advanced → Go to project → Allow). This creates the `TransitOPS` tab. It fails with a clear message if `SHEET_ID` or the secret is missing or too short.
4. **Deploy → New deployment → Web app**, Execute as **Me**, access **Anyone**. Copy the URL. It must look like `https://script.google.com/macros/s/<id>/exec`; the backend rejects anything else.
5. After **every** code change: Deploy → Manage deployments → edit → **New version**.

## 3. Twilio WhatsApp

1. Create a Twilio account and verify your phone.
2. Console → Messaging → Try it out → **Send a WhatsApp message**.
3. From each test phone, WhatsApp the sandbox number the text `join <your-words>`.
4. Copy **Account SID** and **Auth Token** into the Script Properties above.
5. Driver phones in the app must be `+<country code><number>` (e.g. `+919876543210`); the app validates this.
6. Production later: register a WhatsApp Sender through a Meta Business account and get message templates approved.

## 4. Backend `.env`

Copy `backend/.env.example` to `backend/.env`:

```
PORT=5050
FIREBASE_PROJECT_ID=transitops-faa17
MANAGER_EMAILS=you@gmail.com,sam@gmail.com
SHEETS_URL=<the /exec URL>
SHEETS_SECRET=<same value as the Script Property>
FRONTEND_ORIGIN=<deployed frontend URL, if different origin>
```

Start with `npm start`. Without `MANAGER_EMAILS` sign-in returns "Set MANAGER_EMAILS on the server".

## 5. Firebase sign-in

1. Firebase console → project `transitops-faa17` (or your own) → **Authentication → Sign-in method → Google → Enable**.
2. **Authentication → Settings → Authorized domains**: add your deployed frontend domain (and `localhost`).
3. If you use your own project, set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` in `frontend/.env`, and `FIREBASE_PROJECT_ID` in the backend.
4. Set `VITE_API_URL` in `frontend/.env` to the deployed backend URL.

## 6. First end-to-end test

1. Sign in as a manager (an email from `MANAGER_EMAILS`).
2. Add a driver with a real email and `+91…` WhatsApp number, add a vehicle, dispatch a trip.
3. Sheet `TransitOPS` tab gains rows. The driver receives the email and WhatsApp.
4. Open **Alerts**; on the WhatsApp entry click **Check delivery** to pull the Twilio status.
5. Add the driver's Google email as a member with role **Driver**, sign in as them, accept the trip and deliver it.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| "Google Sheets is not configured" | `SHEETS_URL` isn't the exact `/exec` form, or `SHEETS_SECRET` < 32 chars |
| "Access denied" | Backend and Script Property secrets differ |
| "Could not confirm Sheets data" | `setup` not run, wrong `SHEET_ID`, or tab layout edited by hand |
| "Fleet changed. Refresh" | Two people saved at once; refresh and retry (expected) |
| Notification status `disabled` | `ENABLE_EMAIL` / `ENABLE_WHATSAPP` not `true`, or Twilio rows missing |
| `quota exhausted` | Daily Gmail limit reached |
| WhatsApp `failed` with a Twilio code | Phone not in sandbox (63015 family), or bad number format |
| Code change has no effect | Forgot to deploy a new version |

## Security

Do not commit `.env`, `Code.gs`, or any token. Rotate `SHEETS_SECRET` and `TWILIO_AUTH_TOKEN` if they were ever pasted in chat or email.
