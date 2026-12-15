# Engineering facts from TransitOPS

These examples come from this checkout. Each includes a way to explore the observation yourself.

## 1. A 446 KB file can have a 128 KB gzip representation

The Phase 1 production build reported **446.16 kB** for the main JavaScript bundle and **127.68 kB** for its gzip representation. The smaller number is about 29% of the first. A browser can receive compressed bytes and recover the original code. Hosting configuration determines what actually crosses the network.

Run `npm.cmd run build --prefix frontend` and inspect the two columns. After deployment, compare them with the browser Network panel. The image example works a little differently. A site can send a smaller, lower-resolution preview and fetch a separate, larger image on demand. The preview alone cannot restore detail it never contained. No particular image platform was tested here.

## 2. Opening the dashboard can cost less than opening the scanner

The original build produced a single 658.41 kB main script. The revised build has a separate QR scanner chunk of about 153 kB. `frontend/src/App.jsx` loads the scanner on demand. Other code changed too, so the entire size difference cannot be attributed to one edit.

Open the browser Network panel, reload the dashboard and then open Scan vehicle QR on an accepted trip. Look for when the scanner file appears. This is called lazy loading.

## 3. A page reload and a sign-out answer different questions

The preview role lives in tab-scoped session storage. The sample fleet lives in local storage for the site. Reloading restores both in the same tab. Signing out clears the role while leaving the sample fleet available for the next deliberate demo session. Keep sensitive data out of the sample store.

Dispatch a sample trip, sign out, then enter the demo again. Compare the restored trip with the sign-in page you saw in between.

## 4. A stale version can stop two people booking the same truck

Imagine two operators reading revision 2. The first saves and the Sheet becomes revision 3. When the second submits revision 2, the worker can reject that change. The lock keeps another write from slipping between the comparison and the save. Our simulation verifies rejection of an old revision. Real concurrent Google requests still need testing.

Find the first test in `tests/sheets.test.mjs`. It also counts message attempts, because a duplicated notification can mislead a driver even when the trip list looks correct.

## 5. One trip can have several true statuses

A dispatch can be saved while its email is submitted and its WhatsApp message is still queued. Delivery and the driver’s decision to accept a trip need separate evidence. Look at the test that calls `refreshDelivery` and compare it with the driver acceptance event in Trip history.

## 6. A health check can succeed with integrations switched off

Open [API health](http://localhost:3001/api/health). The process can respond successfully while the manager list and Sheets settings are absent. These flags describe configuration. A real login and a confirmed row in the intended Sheet are separate tests.

## 7. One scan produces two events

In the Trip 104 exercise the assigned QR must match the trip and vehicle. A valid scan writes **Vehicle QR Scan** and **In Transit** during one update. They share a timestamp. Repeating the same action cannot create another departure. The driver still has to confirm delivery. Check the seven events in the trip history and the duplicate-scan assertion in `tests/fleet.test.mjs`.

## 8. A moving marker can come from a clock

The local map estimates the fraction travelled from elapsed hours × 46 km/h ÷ planned kilometres. After one hour of a 150 km journey that is about 31%. The diagram stops at 98% and leaves delivery to a human. A route outside the known cities has no plotted position. Pausing freezes the display while elapsed time continues.

## 9. A public demo can be prepared locally

Run `npm.cmd run release:check` and inspect the manifest. The December 15 Operations build listed 13 files totalling 7,670,587 bytes, including the local OCR engine and English data. Changing code can change both the bundle names and the hashes. A SHA-256 digest identifies the bytes reviewed. Inspecting those bytes and checking the browser’s network activity answer different privacy questions.

## 10. Closing a fuel alert leaves the cost in place

After [the Trip 104 demonstration](../DEMO.READ.md), the dashboard showed three open issues. Marking the fuel anomaly reviewed brought that count down to two. The expense total remained ₹4,180. Both sample fuel entries were still recorded. The review changed which items needed attention.

## 11. Contribution and cash collected can differ

Trip 105 has ₹28,000 freight and four billable hours at ₹500 per hour. After approval, charges total ₹30,000. Subtract the approved ₹1,900 receipt for a contribution of ₹28,100 before overheads. A ₹4,000 payment leaves ₹26,000 due. A ₹3,000 driver advance less that receipt leaves ₹1,100 for the driver to return. Neither the advance nor its repayment adds a second expense. Try the [Operations exercise](../DEMO.READ.md#the-operations-demo--trip-105).
