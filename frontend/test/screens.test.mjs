import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

const server = await createServer({
  root: fileURLToPath(new URL('../', import.meta.url)),
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
  cacheDir: 'node_modules/.vite-screen-tests'
});
after(() => server.close());

const { AuthContext, FleetContext } = await server.ssrLoadModule('/src/context/contexts.js');
const { emptyFleet, applyAction } = await server.ssrLoadModule('/src/domain/fleet.js');

async function screen(path, auth, fleet) {
  const page = await server.ssrLoadModule(`/src/${path}.jsx`);
  return renderToStaticMarkup(createElement(MemoryRouter, {},
    createElement(AuthContext.Provider, { value: auth },
      createElement(FleetContext.Provider, { value: fleet }, createElement(page.default)))));
}

test('the review has a live site frame, journey checklist and check command', async () => {
  const markup = await screen('review/PhaseOne');
  assert.match(markup, /<iframe[^>]*src="\/login"/);
  assert.match(markup, /Scan the vehicle QR/);
  assert.match(markup, /npm run phase1:check/);
});

test('only a demo-enabled login offers the preview button', async () => {
  const login = await screen('pages/Login', { demoEnabled: false });
  assert.match(login, /Sign in with Google/);
  assert.doesNotMatch(login, /Explore local demo/);
  const demo = await screen('pages/Login', { demoEnabled: true, error: 'Sign-in cancelled.' });
  assert.match(demo, /Explore local demo/);
  assert.match(demo, /role="alert"/);
});

test('a public reviewer sees sample entry and a manual feedback action without a login prompt', async () => {
  const welcome = await screen('pages/Login', { demoOnly: true });
  assert.match(welcome, /Explore local demo/);
  assert.match(welcome, /fictional details only/);
  assert.doesNotMatch(welcome, /Sign in with Google|Fleet sign-in/);
  const feedback = await screen('components/Feedback');
  assert.match(feedback, /Copy feedback/);
  assert.match(feedback, /Nothing is sent automatically/);
});

test('demo analytics count fuel once and avoid infinite returns for a sample vehicle', async () => {
  const fleet = emptyFleet();
  const now = '2026-12-15T02:00:00Z';
  applyAction(fleet, 'addVehicle', { reg: 'MH-01', capacity: 1500 }, 'truck', now);
  applyAction(fleet, 'logFuelEntry', { vehicleId: 'truck', liters: 10, distance: 100, cost: 900 }, 'fuel', now);
  const markup = await screen('pages/Analytics', null, fleet);
  assert.match(markup, /₹900/);
  assert.doesNotMatch(markup, /1,800|Infinity|NaN/);
  assert.match(markup, /10.0 L\/100 km/);
});

test('dispatch appears in the dashboard and the alerts list as a local record', async () => {
  const fleet = { ...emptyFleet(), demo: true, channels: {} };
  const now = '2026-12-15T02:00:00Z';
  assert.match(await screen('pages/Dashboard', null, fleet), /Plan your first trip/);
  applyAction(fleet, 'addVehicle', { reg: 'MH-01', capacity: 1500 }, 'truck', now);
  applyAction(fleet, 'addDriver', { name: 'Asha', license: 'D-1', expiryDate: '2030-04-01' }, 'driver', now);
  applyAction(fleet, 'dispatch', { source: 'Pune', destination: 'Nashik', driverId: 'driver', vehicleId: 'truck', cargoWeight: 1200, distance: 210 }, 'trip', now);
  assert.match(await screen('pages/Dashboard', null, fleet), /Pune → Nashik/);
  const alerts = await screen('pages/Alerts', null, fleet);
  assert.match(alerts, /recorded/);
  assert.doesNotMatch(alerts, /delivered/i);
});



test('operations view shows exceptions, simulated locations and an assigned driver journey', async()=>{
  const {sampleFleet}=await server.ssrLoadModule('/src/domain/demo.js');
  const fleet={...sampleFleet().fleet,demo:true,channels:{}};
  const auth={role:'Fleet Manager'};
  const markup=await screen('pages/Dashboard',auth,fleet);
  for (const text of ['Expired licence','Assignment blocked','In maintenance','Fuel anomaly','Simulated tracking']) assert.ok(markup.includes(text));
  const driver=await screen('pages/Driver',auth,fleet);
  for (const text of ['Accept trip','Reject assignment','Parking','To destination','Chakan A3']) assert.ok(driver.includes(text));
  assert.doesNotMatch(driver,/Confirm delivery/);
});
