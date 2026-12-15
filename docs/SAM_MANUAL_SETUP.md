# Manual setup for Sam — Email, WhatsApp, Database, Sign-in

TransitOPS has **two deploy paths**. Pick one:

| | **Path A — Cloudflare Worker (current)** | **Path B — Apps Script (alternative)** |
|---|---|---|
| Database | Cloudflare D1 | Google Sheet |
| Email | Gmail API (OAuth refresh token) | `MailApp` |
| WhatsApp | Meta WhatsApp Cloud API (direct) | Twilio |
| API | `cloudflare/worker.mjs` | Express `backend/` → Apps Script |
| Deploy | `npm run deploy:cloudflare` | paste `apps-script/Code.gs` |

Everything below needs account logins, so it is manual. Track progress in `SAM_CHECKLIST.csv`.

---

## Path A — Cloudflare Worker

### A1. Prepare

```bash
npm run setup
npx wrangler login
```

`wrangler.jsonc` already names the Worker `transitops`, sets `FIREBASE_PROJECT_ID=transitops-5aa35` and points at a D1 database id. **If you deploy from a different Cloudflare account, create your own database and put its id in `wrangler.jsonc`:**

```bash
npx wrangler d1 create transitops
```

### A2. Database

```bash
npx wrangler d1 migrations apply transitops --remote
```

Creates the tables from `cloudflare/migrations/0001_fleet.sql`.

### A3. Secrets and variables

Set each with `npx wrangler secret put NAME` (it prompts for the value). `keep_vars` is on, so dashboard values survive deploys.

| Name | Value |
|---|---|
| `MANAGER_EMAILS` | comma-separated Google emails of Fleet Managers. **Sign-in stays disabled until this is set.** |
| `ENABLE_EMAIL` | `true` |
| `GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN` | from A4 |
| `ENABLE_WHATSAPP` | `true` |
| `WA_TOKEN` | Meta access token (A5) |
| `WA_PHONE_ID` | digits only, the WhatsApp phone number ID (A5) |
| `WA_VERSION` | Graph API version in the form `v21.0` (use the version Meta's console shows) |
| `WA_VERIFY_TOKEN` | any random string you invent; reused in A5 |
| `WA_APP_SECRET` | Meta app secret (A5) |

A channel only turns on when **all** of its values are valid.

### A4. Gmail sending (OAuth)

1. console.cloud.google.com → create/select a project → **APIs & Services → Library → Gmail API → Enable**.
2. **OAuth consent screen**: External, add your sending Gmail as a test user, add scope `https://www.googleapis.com/auth/gmail.send`.
3. **Credentials → Create OAuth client ID → Web application**. Add redirect URI `https://developers.google.com/oauthplayground`. Copy the client ID and secret.
4. Open developers.google.com/oauthplayground → gear icon → tick **Use your own OAuth credentials** → paste ID/secret → authorize `gmail.send` with the sending account → **Exchange authorization code** → copy the **refresh token**.
5. **Publish the consent screen to production** (otherwise the token dies after 7 days while in "Testing"). The app then shows `reconnect Gmail` as the email status.
6. The sender is whichever Google account authorized in step 4.

### A5. WhatsApp Cloud API (Meta)

1. developers.facebook.com → **Create app → Business** → add the **WhatsApp** product.
2. **WhatsApp → API Setup**: note the **Phone number ID** (`WA_PHONE_ID`). Add recipient numbers for the free test number.
3. Token: the console token lasts 24 hours. For real use create a **System User** in Business Settings and generate a permanent token with `whatsapp_business_messaging` (`WA_TOKEN`).
4. **App settings → Basic → App secret** (`WA_APP_SECRET`).
5. After the Worker is deployed (A6): **WhatsApp → Configuration → Webhook**: Callback URL `https://<your-worker-domain>/api/whatsapp`, Verify token = your `WA_VERIFY_TOKEN`, then **subscribe to `messages`**.
6. **How sending works (important):** the app sends free-form messages only inside the 24-hour window after the driver last messaged the business number. A driver who has never written first shows status **`awaiting driver message`**. Tell each driver to send "Hi" to the business number once, and repeat if more than a day passes.
7. A driver who sends `STOP` is marked **opted out** and receives nothing until they send `START`.
8. Messages outside the window need a Meta-approved template; the app does not send templates yet.

### A6. Deploy and verify

```bash
npm run deploy:cloudflare
```

This builds, runs `test:cloudflare`, then `wrangler deploy`. Then open `https://<worker>.workers.dev/api/health`. A healthy answer looks like `{"status":"ok","database":"D1","google":true,"email":true,"whatsapp":true}`.

| Field | If false |
|---|---|
| `status` | D1 migration not applied |
| `google` | `MANAGER_EMAILS` unset, or the domain isn't in Firebase authorized domains (A7) |
| `email` | a Gmail value missing or `ENABLE_EMAIL` not `true` |
| `whatsapp` | a `WA_*` value missing/invalid or `ENABLE_WHATSAPP` not `true` |

### A7. Firebase sign-in

1. Firebase console → project `transitops-5aa35` → **Authentication → Sign-in method → Google → Enable**.
2. **Authentication → Settings → Authorized domains** → add `<worker>.workers.dev` (and your custom domain).
3. The Worker accepts only Google accounts with a verified email whose ID token is issued for the configured project.

### A8. First end-to-end test

1. Sign in with a `MANAGER_EMAILS` account.
2. Add a driver with a real email and a `+91…` WhatsApp number, add a vehicle, dispatch a trip.
3. Driver gets the email. For WhatsApp, the driver must have messaged the business number first (A5.6).
4. In **Alerts**, delivery statuses move through submitted → sent → delivered → read as Meta's webhook calls arrive.
5. Add the driver's Google email as a member with role **Driver**, sign in as them, accept and deliver.

---

## Path B — Apps Script + Twilio (alternative)

```bash
npm run setup
npm run build:script     # creates apps-script/Code.gs (git-ignored)
```

1. sheets.new → copy the Sheet ID from the URL.
2. **Extensions → Apps Script** → paste all of `apps-script/Code.gs` → save.
3. **Project Settings → Script properties**:

| Property | Value |
|---|---|
| `SHEET_ID` | the Sheet ID |
| `SHEETS_SECRET` | random, **32+ characters** |
| `ENABLE_EMAIL` | `true` |
| `ENABLE_WHATSAPP` | `true` (needs the three Twilio rows) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Twilio console |
| `TWILIO_WHATSAPP_FROM` | number only, e.g. `+14155238886` (the code adds `whatsapp:`) |

4. Run **setup** once and approve permissions. It creates the `TransitOPS` tab.
5. **Deploy → New deployment → Web app** (Execute as Me, access Anyone). The URL must match `https://script.google.com/macros/s/<id>/exec`.
6. Twilio sandbox: Console → Messaging → Try it out → WhatsApp; every phone must send `join <words>` to the sandbox number first.
7. `backend/.env`: `FIREBASE_PROJECT_ID=transitops-5aa35`, `MANAGER_EMAILS`, `SHEETS_URL`, `SHEETS_SECRET` (identical to the property), optional `FRONTEND_ORIGIN`. Run `npm start`.
8. After **every** Apps Script change: Deploy → Manage deployments → **New version**. Apps Script's parser rejects newer syntax such as `||=`; Sam's latest commit fixed one.

In Alerts, **Check delivery** pulls the Twilio status on this path.

---

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| "Shared sign-in is pending activation" | `MANAGER_EMAILS` not set (A) |
| `/api/health` `google:false` | domain not authorized in Firebase, or project id mismatch |
| WhatsApp `awaiting driver message` | driver hasn't messaged the number in 24 h (A5.6) |
| WhatsApp `opted out` | driver sent STOP; they must send START |
| WhatsApp `failed` | wrong `WA_TOKEN`/`WA_PHONE_ID`, expired 24 h test token, or recipient not on the test list |
| Webhook verify fails | `WA_VERIFY_TOKEN` differs from Meta's field |
| Email `reconnect Gmail` | refresh token revoked or expired (consent screen still in Testing) |
| Email `invalid address` | driver email malformed |
| "Fleet changed. Refresh" | two people saved at once (expected) |
| (B) "Google Sheets is not configured" | `SHEETS_URL` not the exact `/exec` form, or secret < 32 chars |
| (B) code change has no effect | forgot to deploy a New version |

## Security

Never commit `.env`, `Code.gs` or any token. Rotate `SHEETS_SECRET`, `WA_TOKEN`, `GMAIL_CLIENT_SECRET` and `TWILIO_AUTH_TOKEN` if they were ever pasted in chat or email.
