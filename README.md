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
