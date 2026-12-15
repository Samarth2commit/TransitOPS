import test from 'node:test';
import assert from 'node:assert/strict';
import { attemptLogin, previewSession, clearPreview } from '../frontend/src/domain/session.js';

function tabStorage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test('a cancelled Google pop-up leaves no demo identity after reload', async () => {
  const storage = tabStorage();
  assert.equal(previewSession(storage, true), null);
  const failure = await attemptLogin(storage, async () => { throw { code: 'auth/popup-closed-by-user' }; });
  assert.match(failure, /cancelled/);
  assert.equal(previewSession(storage, true), null);
});

test('explicit demo access survives a reload and ends at sign-out', () => {
  const storage = tabStorage();
  const session = previewSession(storage, true, 'Fleet Manager');
  assert.equal(session.demo, true);
  assert.deepEqual(previewSession(storage, true), session);
  assert.equal(previewSession(storage, false), null);
  clearPreview(storage);
  assert.equal(previewSession(storage, true), null);
});

test('a failed provider request clears any old preview identity', async () => {
  const storage = tabStorage();
  previewSession(storage, true, 'Driver');
  const failure = await attemptLogin(storage, async () => { throw new Error('Offline'); });
  assert.match(failure, /failed/);
  assert.equal(previewSession(storage, true), null);
});
