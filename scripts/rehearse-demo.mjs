import { mkdir, writeFile } from 'node:fs/promises';
import { manifest, manifestUrl } from './demo-manifest.mjs';

await mkdir(new URL('.', manifestUrl), { recursive: true });
await writeFile(manifestUrl, JSON.stringify(manifest, null, 2) + '\n');
for (const {path, bytes, sha256} of manifest.files) console.log(path, bytes, sha256);
console.log(manifest.files.length, 'files,', manifest.totalBytes, 'bytes. Saved output/visuals/demo-manifest.json locally. Nothing uploaded.');
