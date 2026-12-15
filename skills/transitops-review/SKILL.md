---
name: transitops-review
description: Run a local TransitOPS phase review, separate simulated outcomes from live evidence, and update the engineering notes after a change to the fleet workspace.
---

# TransitOPS review

Read `PROJECT_HANDOFF.md` and `docs/implementation.md` at the repo root. Use the active phase and latest user feedback. Preserve edits visible in `git status`.

1. Explain which observed behavior is changing and why. Reproduce it with a small synthetic record or a signed-out tab. Keep developer checks out of the production bundle.
2. Run the affected suite from `scripts/phase-one-check.mjs`. Regenerate `apps-script/Code.gs` with `npm run build:script` before testing the Sheets worker. Edit its three source files instead of the generated file.
3. Run `npm run phase1:check`. Inspect each exit status and warning count, plus the timestamp in `scripts/.phase-one.json`. This local report can contain terminal paths. Keep it out of commits and the public site.
4. Use `npm start` and `npm run review` in separate terminals when needed. Verify `/api/health` and `/review` on the local Vite origin. Check desktop, phone, keyboard, error states and reloads when a browser is available. Keep operator checkboxes for the human reviewer.
5. Label Node-rendered markup, browser evidence, simulated services and live results separately. Never infer a successful delivery from a saved trip. Confirm recipients and spending with the user before external sends.
6. Update the handoff, implementation history, learning exercise, engineering story and relevant facts. Give the reviewer a starting state, one action, an observable result and a way to report a mismatch.
