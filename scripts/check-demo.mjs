import { copyFile, readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../frontend/review-build/', import.meta.url));
await copyFile(new URL('demo.vercel.json', import.meta.url), join(root, 'vercel.json'));
const files = await readdir(root, { recursive: true, withFileTypes: true });
const blocked = /firebase|AIza[\w-]{30}|supabase|googleapis|sign in with google|__phase-one|\/api\/session|\/api\/fleet|[\w.+-]+@(?!example\.com\b)[\w.-]+\.[a-z]{2,}\b/i;
const ocrFiles = new Map([
  ['assets/receipt-worker.js','tesseract.js/dist/worker.min.js'],
  ['assets/receipt-core.js','tesseract.js-core/tesseract-core-lstm.wasm.js'],
  ['assets/ocr/eng.traineddata.gz','@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz']
]);
let demo = false;
export const assets = new Map();
for (const file of files) {
  const path = join(file.parentPath, file.name);
  const name = relative(root, path).replaceAll('\\', '/');
  if (file.isFile() && name==='offline.js')continue;
  if (file.isDirectory() && ['assets','assets/ocr'].includes(name)) continue;
  if(file.isFile() && ocrFiles.has(name)) {
    const source=await readFile(new URL('../frontend/node_modules/'+ocrFiles.get(name),import.meta.url));
    assert.ok((await readFile(path)).equals(source),'OCR asset changed');
    assets.set(name,source);continue;
  }
  assert.ok(file.isFile() && /^(index\.html|vercel\.json|assets\/[\w.-]+\.(css|js))$/.test(name), 'Unexpected public file ' + name);
  const contents = await readFile(path, 'utf8');
  if (name === 'index.html') assert.ok(contents.replaceAll('&#39;', "'").includes("connect-src 'none'"), 'Demo privacy policy missing');
  assert.ok(!blocked.test(contents), 'Unexpected integration or address in ' + name);
  if (name !== 'vercel.json') assets.set(name, Buffer.from(contents));
  if (contents.includes('Explore local demo') && contents.includes('Copy feedback')) demo = true;
}
for(const name of ocrFiles.keys())assert.ok(assets.has(name));
const version=createHash('sha256');for(const body of assets.values())version.update(body);
const cacheName='transitops-review-'+version.digest('hex').slice(0,16);
const list=[...assets.keys()].map(name=>'/'+name);
const sw="const CACHE='"+cacheName+"';const FILES="+JSON.stringify(list)+";\n"+await readFile(new URL('demo-worker.js',import.meta.url),'utf8');
await (await import('node:fs/promises')).writeFile(join(root,'offline.js'),sw);
assets.set('offline.js',Buffer.from(sw));
assert.ok(demo, 'Demo entry and feedback controls are missing');
console.log('Demo files checked. Local build contains only HTML, CSS, JavaScript, local OCR data and static hosting settings.');
