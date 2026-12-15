import { createHash } from 'node:crypto';
import { assets } from './check-demo.mjs';

export const manifestUrl = new URL('../output/visuals/demo-manifest.json', import.meta.url);
const files = [...assets.keys()].sort().map(path => {
  const body = assets.get(path);
  return { path, bytes: body.length, sha256: createHash('sha256').update(body).digest('hex') };
});
export const manifest = { files, totalBytes: files.reduce((sum, f) => sum + f.bytes, 0) };
