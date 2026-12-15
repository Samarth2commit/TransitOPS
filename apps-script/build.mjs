import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const domain = (read('../frontend/src/domain/operations.js')+'\n'+read('../frontend/src/domain/fleet.js').replace(/^import .*$/gm,'')).replace(/^export function /gm, 'function ');
writeFileSync(new URL('Code.gs', import.meta.url), `${domain}\n${read('storage.gs')}\n${read('messages.gs')}`);
console.log('Google Apps Script bundle ready in apps-script/Code.gs');
