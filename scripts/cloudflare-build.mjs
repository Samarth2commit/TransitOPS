import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFile, readdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const root = fileURLToPath(new URL('../frontend/', import.meta.url));
const resolve = createRequire(new URL('../frontend/package.json', import.meta.url)).resolve;
const { build } = await import(pathToFileURL(resolve('vite')));
const dir = new URL('../output/cloudflare/', import.meta.url);
process.env.VITE_API_URL = '/api';
process.env.VITE_ENABLE_DEMO = 'true';
process.env.VITE_FIREBASE_PROJECT_ID = JSON.parse(await readFile(new URL('../wrangler.jsonc',import.meta.url),'utf8')).vars.FIREBASE_PROJECT_ID;
await build({root, mode:'cloudflare', publicDir:false, build:{outDir:fileURLToPath(dir),emptyOutDir:true}});
const files=[];
const version=createHash('sha256');
for (const file of await readdir(dir,{recursive:true,withFileTypes:true})) {
  if (file.isDirectory()) continue;
  const path=join(file.parentPath,file.name);
  const name=relative(fileURLToPath(dir),path).replaceAll('\\','/');
  assert.ok(file.isFile() && /^(index\.html|assets\/([\w-]+\.(?:js|css)|operations-hub-[\w-]+\.jpg|ocr\/eng\.traineddata\.gz))$/.test(name),'Unexpected file '+name);
  const body=await readFile(path);
  if(name.endsWith('.jpg')) assert.ok(body.equals(await readFile(new URL('../frontend/src/assets/visuals/operations-hub.jpg',import.meta.url))),'Unrecognized image');
  if(!name.endsWith('.gz')) assert.doesNotMatch(body.toString(),/__phase-one|@gmail\.com|GMAIL_REFRESH_TOKEN|WA_APP_SECRET|BEGIN PRIVATE KEY/i,'Unexpected private data in '+name);
  // Workers redirects /index.html to /. A redirected response cannot serve offline navigation.
  files.push(name==='index.html' ? '/' : '/'+name);
  version.update(name).update(body);
}
// Cache just the compiled app. API responses and private fleet data stay outside the cache.
const worker=await readFile(new URL('demo-worker.js',import.meta.url),'utf8');
const cacheName='transitops-review-'+version.update(worker).digest('hex').slice(0,16);
await writeFile(new URL('offline.js',dir), 'const CACHE='+JSON.stringify(cacheName)+';const FILES='+JSON.stringify(files)+';\n'+worker);
await writeFile(new URL('_headers',dir), [
  '/*',
  '  X-Content-Type-Options: nosniff',
  '  Referrer-Policy: no-referrer',
  '  X-Frame-Options: DENY',
  '  Permissions-Policy: camera=(self), geolocation=(self), microphone=(self)',
  '  Cross-Origin-Opener-Policy: same-origin-allow-popups',
  "  Content-Security-Policy: frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  '/',
  '  Cache-Control: no-cache',
  '/index.html',
  '  Cache-Control: no-cache',
  '/offline.js',
  '  Cache-Control: no-cache',
  ''
].join('\n'));
