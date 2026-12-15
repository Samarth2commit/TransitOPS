import { mkdir, readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { manifest, manifestUrl } from './demo-manifest.mjs';
import { extname } from 'node:path';
import { assets } from './check-demo.mjs';

const types = { '.gz': 'application/octet-stream', '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const files = [...assets].map(([path, body]) => ({ path, size: body.length, contentType: types[extname(path)] }));
const publish = 'https://here.now/api/v1/publish';

async function post(url, body) {
  const response = await fetch(url, {
    method: 'POST', redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'X-HereNow-Client': 'codex/direct-api' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error('Hosting request failed with HTTP ' + response.status);
  return response.json();
}

async function release() {
  if (process.argv.length !== 3 || process.argv[2] !== '--publish') {
    throw new Error('Publishing is off. Run npm run release:check to prepare the demo locally.');
  }
  const reviewed = JSON.parse(await readFile(manifestUrl, 'utf8'));
  assert.deepEqual(reviewed, manifest, 'The build changed. Run release:check and review the files again.');
  const site = await post(publish, { files, spaMode: true, displayName: 'TransitOPS fleet demo', displayDescription: 'Try a simulated Indian fleet, assign a truck, verify its QR and complete delivery.' });
  if (!/^[a-z0-9-]+$/.test(site.slug) || !site.claimUrl?.startsWith('https://here.now/')) throw new Error('Unexpected host response');
  const directory = new URL('../output/private/', import.meta.url);
  await mkdir(directory, { recursive: true });
  const ownerFile = 'owner-' + site.slug + '.txt';
  await writeFile(new URL(ownerFile, directory), site.claimUrl + '\n', { flag: 'wx', mode: 0o600 });
  console.log('Private site ownership link saved to output/private/' + ownerFile);
  for (const upload of site.upload.uploads) {
    const body = assets.get(upload.path);
    if (!body || !new URL(upload.url).hostname.endsWith('.r2.cloudflarestorage.com') || new URL(upload.url).protocol !== 'https:') throw new Error('Unexpected upload request');
    const response = await fetch(upload.url, { method: 'PUT', redirect:'error', headers: upload.headers, body, signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error('Asset upload failed with HTTP ' + response.status);
  }
  const live = await post(publish + '/' + site.slug + '/finalize', { versionId: site.upload.versionId });
  if (!live.success || !live.siteUrl) throw new Error('The host did not confirm the release');
  console.log('Public demo', live.siteUrl, 'expires', live.publishStatus?.expiresAt || site.expiresAt, 'version', live.currentVersionId);
}

release().catch(error => {
  console.error('Demo release failed.', error.cause?.code || error.message.replace(/https?:\S+/g, '[private URL]'));
  process.exitCode = 1;
});
