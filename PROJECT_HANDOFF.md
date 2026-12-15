# TransitOPS project handoff

**December 15, 2026 · B1Samarth · 11:30 AM IST target · ₹0 budget**

Samarth chose to keep the demonstration local until he is ready to post or gather feedback. No files were uploaded. Do not publish on a timer, enable Google, use a personal account or send real notifications. A future public demo should contain only the fictional browser client.

Open [the running demo](http://localhost:3001/) or [the local review desk](http://localhost:3001/review). Restart with `npm.cmd run review` if needed. The demo can run without the backend. The [offline walkthrough](output/visuals/transitops-walkthrough.html) contains ten screens captured from the checked build.

| Phase | Evidence on December 15 | Open verification |
| --- | --- | --- |
| Foundation | Explicit preview entry, reload, sign-out and a browser-only build. Local API health reported Google and Sheets off. | Leave account login off for the demo. |
| Interface | Chrome at 1366 × 900 and 390 × 844. All nine Operations tabs, six driver languages and local receipt OCR exercised. | Reviewer feedback, real handset, camera, local voice and model support. |
| Dispatch | Trip 104 completed with seven recorded events. Trip 105 covered inspection holds, proof, billing, settlement, recognition and a return draft. Tests cover capacity, licences, conflicting assignments, rejection, cancellation, wrong and duplicate QR scans. | Physical vehicle handoff and concurrent use of a live Sheet. |
| Integrations | Generated Apps Script worker tested with stand-ins for Sheets, email and Twilio. In-app alerts, unread count and sample team roles work locally. | Real identities, shared storage and provider delivery remain unverified. |
| Release | Local bundle checked, file hashes recorded and a standalone walkthrough generated. | Public release deferred by request. No hosting test or public URL. |

## Review evidence

- All ten commands passed with 45 tests and zero lint warnings. The suite includes 3 API, 3 session, 6 React rendering, 9 fleet, 16 Operations and 8 simulated worker tests. Inspect the generated `scripts/.phase-one.json` via the review desk. The report can contain local paths. Keep it private.
- Separate Chrome runs used isolated storage at both sizes on the compiled demo and running review site. The compiled demo also reloaded offline and ran OCR on a synthetic slip. Tests simulated speech and AI, and inspected the selected print record without invoking a system dialog. The dispatch test entered by keyboard, edited a blocked draft, uploaded an assigned QR image on desktop, used the demo scan at phone width, reloaded in transit, followed the map and completed the trip. It also checked analytics, a sample role, unread alerts and sign-out. No external or API requests were observed during those test paths.
- The route diagram uses simulated progress. The optional directions link opens an external map when selected. Analytics uses estimated revenue and sample expenses. Keep genuine staff and operating data out of this preview. Role switching in the demo illustrates the workflow. Enforcement in the private version depends on verified identity and worker permissions.
- The sample fleet uses `transitops_local_demo_v2`. Old browser data remains separate. There is no sync between devices. **Reset demo** replaces the current sample changes. For an untouched review, open a fresh private window instead.

## Next review

Use [the presenter’s guide](DEMO.READ.md) for a customer conversation. For the new exercise choose **Operations → Receipts → TRIP-105** in a fresh demo. [Scan the sample slip](output/visuals/sample-receipt.png) and approve ₹1,900. Check for ₹26,100 contribution before waiting charges. The next private pilot milestone is a manager and driver completing the same trip on separate devices with verified accounts.

Choose **Explore local demo → Assignment blocked**. Change Trip 104 to 1,200 kg, save it, then reopen it. Expect Pune to Mumbai and a 1,500 kg truck. Follow [the exercise](docs/learn.md) to completion. Use **Feedback → Copy feedback** to record what you saw and what you expected. The checkboxes are reserved for the human reviewer.

Refer to [the implementation guide](docs/implementation.md) for the local release rehearsal and [AI context](docs/ai-context.md) for the project map.
