import { writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stripVTControlCharacters } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const file = new URL('./.phase-one.json', import.meta.url);
const checks = [
  ['API access', 'Health, signed-out requests and simulated Google identities', 'npm test --prefix backend'],
  ['Session lifecycle', 'Cancel, refresh and sign out with a simulated pop-up and tab storage', 'node --test tests/session.test.mjs'],
  ['React screens', 'Render the review, sign-in, dashboard and alerts in Node. Browser inspection is separate.', 'node --test frontend/test/screens.test.mjs'],
  ['Fleet rules', 'Draft, double booking, acceptance, QR, return and fuel alerts', 'node --test tests/fleet.test.mjs'],
  ['Operations', 'Dispatch controls, delivery evidence, billing, tracking, language labels and fleet reports', 'node --test tests/operations.test.mjs'],
  ['Apps Script build', 'Combine shared fleet rules and the Sheets worker into Code.gs', 'npm run build:script'],
  ['Storage simulation', 'Role boundaries, revisions, message failures and lifecycle triggers with test doubles', 'node --test tests/sheets.test.mjs'],
  ['Website build', 'Compile React for deployment and show the bundle sizes', 'npm run build --prefix frontend'],
  ['Local release check', 'Build the demo, check for account integrations and list the files and hashes locally. No upload.', 'npm run release:check'],
  ['Code quality', 'Review frontend errors and warnings', 'npm run lint --prefix frontend']
].map(([label, purpose, command]) => ({ label, purpose, command, status: 'waiting' }));

function save(status) {
  return writeFile(file, JSON.stringify({ status, checkedAt: new Date().toISOString(), checks }, null, 2));
}

function execute(check) {
  return new Promise(resolve => {
    const [runner, ...args] = check.command.split(' ');
    if (runner === 'npm') args.unshift(process.env.npm_execpath);
    const child = spawn(process.execPath, args, { cwd: root, env: { ...process.env, CI: '1', NO_COLOR: '1' } });
    let output = '';
    for (const stream of [child.stdout, child.stderr]) {
      stream.on('data', chunk => { output += chunk; });
    }
    child.on('error', error => { output += error.message; });
    child.on('close', code => {
      check.output = stripVTControlCharacters(output).trim().slice(-24000);
      check.warnings = (check.output.match(/: warning /g) || []).length;
      check.tests = Number(check.output.match(/(?:ℹ|#) pass (\d+)/)?.[1] || 0);
      check.status = code === 0 ? 'passed' : 'failed';
      resolve();
    });
  });
}

if (!process.env.npm_execpath) throw new Error('Run this check through npm run phase1:check');
for (const check of checks) {
  if (check.label === 'Storage simulation' && checks.find(item => item.label === 'Apps Script build').status !== 'passed') {
    check.status = 'skipped';
    continue;
  }
  console.log(`\n> ${check.command}`);
  const start = Date.now();
  check.status = 'running';
  await save('running');
  await execute(check);
  check.durationMs = Date.now() - start;
  console.log(check.output);
}
const passed = checks.every(check => check.status === 'passed');
await save(passed ? 'passed' : 'failed');
console.log(`\n${checks.filter(check => check.status === 'passed').length}/${checks.length} commands passed. Open /review on the local development site.`);
if (!passed) process.exitCode = 1;
