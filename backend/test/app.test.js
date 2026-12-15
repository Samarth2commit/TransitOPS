const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const app = require('../src/app');
const firebase = require('../src/config/firebase-admin');

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const request = http.request({ hostname: '127.0.0.1', port: address.port, path, headers: options.headers, method: options.method || 'GET' }, response => {
        let body = '';
        response.on('data', chunk => { body += chunk; });
        response.on('end', () => { server.close(); resolve({ status: response.statusCode, body: JSON.parse(body) }); });
      });
      request.on('error', error => { server.close(); reject(error); });
      request.end();
    });
  });
}

test('health endpoint reports the deployment configuration state', async () => {
  const response = await request('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
  assert.equal(typeof response.body.google, 'boolean');
  assert.equal(typeof response.body.sheets, 'boolean');
});

test('fleet data cannot be read without a verified Google token', async () => {
  const response = await request('/api/fleet');
  assert.equal(response.status, 401);
  assert.match(response.body.error, /sign in/i);
});

test('only an approved verified Google account receives a manager session', async context => {
  const original = process.env.MANAGER_EMAILS;
  context.after(() => {
    if (original === undefined) delete process.env.MANAGER_EMAILS;
    else process.env.MANAGER_EMAILS = original;
  });
  process.env.MANAGER_EMAILS = 'manager@example.com';
  const identity = { uid: 'example', email: 'guest@example.com', email_verified: true, firebase: { sign_in_provider: 'google.com' } };
  context.mock.method(firebase, 'verifyIdToken', async () => identity);
  const headers = { Authorization: 'Bearer test' };
  assert.equal((await request('/api/session', { headers })).status, 403);
  identity.email = 'manager@example.com';
  identity.email_verified = false;
  assert.equal((await request('/api/session', { headers })).status, 403);
  identity.email_verified = true;
  assert.equal((await request('/api/session', { headers })).body.role, 'Fleet Manager');
});
