import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function worker({ rejectMessage = false } = {}) {
  const code = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
  const settings = {
    SHEETS_SECRET: 'a'.repeat(32), SHEET_ID: 'example', ENABLE_EMAIL: 'true', ENABLE_WHATSAPP: 'true',
    TWILIO_ACCOUNT_SID: 'test-account', TWILIO_AUTH_TOKEN: 'test-token', TWILIO_WHATSAPP_FROM: '+15555550100'
  };
  let rows = [];
  let sequence = 0;
  const events = [];
  const sheet = {
    getDataRange: () => ({ getValues: () => rows }),
    getLastRow: () => rows.length, getMaxRows: () => 1000,
    getRange: () => ({
      setValues(values) {
        rows = JSON.parse(JSON.stringify(values)).filter(row => row[0]);
        if (rows.some(row => row[0] === 'trips')) events.push('saved');
      },
      setBackground() { return this; }, setFontColor() { return this; }, setFontWeight() {}
    }),
    setFrozenRows() {}, setColumnWidths() {}, setColumnWidth() {}, hideColumns() {}
  };
  const runtime = {
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => settings }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => rows.length ? sheet : null, insertSheet: () => sheet }), flush() {} },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: body => ({ setMimeType: () => JSON.parse(body) }) },
    Utilities: { getUuid: () => `record-${++sequence}`, base64Encode: () => 'placeholder' },
    MailApp: { getRemainingDailyQuota: () => 1, sendEmail: () => { events.push('email'); } },
    UrlFetchApp: { fetch: (url, options) => {
      const send = options.method === 'post';
      events.push(send ? 'send' : 'poll');
      return {
        getResponseCode: () => rejectMessage ? 400 : 200,
        getContentText: () => JSON.stringify(rejectMessage ? { code: 123 } : { sid: 'sample', status: send ? 'queued' : 'delivered' })
      };
    } }
  };
  runInNewContext(code, runtime);
  runtime.setup();
  function post(action, data, revision, member = '') {
    const contents = JSON.stringify({ secret: settings.SHEETS_SECRET, action, data, revision, actor: member || 'tester@example.com', actorId: member || 'tester', manager: !member });
    return runtime.doPost({ postData: { contents } });
  }
  const vehicle = post('addVehicle', { reg: 'TEST-10', capacity: 800 }, 0);
  const driver = post('addDriver', { name: 'Alex', license: 'D-1', expiryDate: '2099-01-01', email: 'alex@example.com', whatsapp: true, phone: '+15555550101' }, 1);
  const trip = {
    vehicleId: vehicle.fleet.vehicles[0].id, driverId: driver.fleet.drivers[0].id,
    source: 'Pune', destination: 'Nashik', cargoWeight: 400, distance: 210
  };
  return { post, trip, events };
}

test('a stale revision cannot dispatch twice or send a second message', () => {
  const { post, trip, events } = worker();
  assert.equal(post('dispatch', trip, 2).revision, 3);
  assert.equal(post('dispatch', trip, 2).status, 409);
  assert.equal(post('read').fleet.trips.length, 1);
  assert.deepEqual(events.filter(event => event === 'send'), ['send']);
});

test('a rejected WhatsApp message preserves the trip and the email receipt', () => {
  const { post, trip, events } = worker({ rejectMessage: true });
  post('dispatch', trip, 2);
  const { fleet } = post('read');
  assert.equal(events[0], 'saved');
  assert.equal(fleet.trips[0].status, 'Assigned');
  assert.equal(fleet.notifications.find(item => item.channel === 'WhatsApp').status, 'failed');
  assert.equal(fleet.notifications.find(item => item.channel === 'Email').status, 'submitted');
});

test('a queued WhatsApp message changes only after the provider status check', () => {
  const { post, trip } = worker();
  const record = post('dispatch', trip, 2).fleet.notifications.find(item => item.channel === 'WhatsApp');
  assert.equal(record.status, 'queued');
  const result = post('refreshDelivery', { id: record.id }, 3);
  assert.equal(result.fleet.notifications.find(item => item.id === record.id).status, 'delivered');
});


test('start and completion each submit email once and preserve notification status history',async()=>{
  const {vehicleCode}=await import('../frontend/src/domain/fleet.js');
  const {post,trip,events}=worker();
  const driver = 'driver@example.com';
  post('setRole',{email:driver,role:'Driver',driverId:trip.driverId},2);
  const planned=post('dispatch',trip,3).fleet.trips[0];
  const data={id:planned.id,code:vehicleCode(planned)};
  assert.equal(post('acceptTrip',data,4).status,403);
  const accepted = post('acceptTrip',data,4,driver);
  assert.equal(accepted.fleet.trips[0].qrIssue,undefined);
  assert.equal(post('checkIn',{id:planned.id,code:vehicleCode(accepted.fleet.trips[0])},5,driver).status,400);
  post('checkIn',data,5,driver);
  assert.equal(post('checkIn',data,6,driver).status,400);
  post('deliverTrip',data,6,driver);
  const done=post('completeTrip',data,7);
  assert.equal(events.filter(e=>e==='email').length,3);
  assert.deepEqual(done.fleet.notifications.filter(n=>n.channel==='Email').map(n=>n.event),['Completed','In Transit','Assigned']);
  const item=post('refreshDelivery',{id:done.fleet.notifications[0].id},8).fleet.notifications[0];
  assert.equal(item.history[0].status,'queued');
  assert.equal(item.status,'delivered');
});

test('assigned role scopes reads, updates and unread state and can be revoked',()=>{
  const {post,trip}=worker();
  const email='alex@example.com';
  const id=post('dispatch',trip,2).fleet.trips[0].id;
  assert.equal(post('session',{},0,email).status,403);
  post('setRole',{email,role:'Driver',driverId:trip.driverId},3);
  assert.equal(post('session',{},0,email).role,'Driver');
  const view=post('read',{},0,email).fleet;
  assert.equal(view.members.length,0);
  assert.equal(view.drivers.length,0);
  assert.equal(view.trips.length,1);
  assert.equal(post('setRole',{email,role:'Fleet Manager'},4,email).status,403);
  assert.equal(post('acceptTrip',{id:'someone-else'},4,email).status,403);
  assert.equal(post('acceptTrip',{id},4,email).revision,5);
  const seen=post('markRead',{},5,email);
  assert.ok(seen.fleet.notifications.every(n=>n.readAt));
  assert.ok(post('read').fleet.notifications.every(n=>!n.readAt));
  post('setRole',{email,role:'Remove'},6);
  assert.equal(post('read',{},0,email).status,403);
});

test('driver claims persist across spreadsheet reads and finance approval books a single expense', () => {
  const { post, trip } = worker();
  const driver = 'driver@example.com';
  const finance = 'finance@example.com';
  post('setRole', { email: driver, role: 'Driver', driverId: trip.driverId }, 2);
  post('setRole', { email: finance, role: 'Financial Analyst' }, 3);
  const { id } = post('dispatch', trip, 4).fleet.trips[0];
  const claim = { id, category: 'Fuel', reference: 'F-01', amount: 1900, liters: 20, distance: 210, note: 'Demo fuel' };
  const pending = post('claim', claim, 5, driver);
  assert.equal(pending.fleet.ledger[0].status, 'Pending');
  const review = { id, entry: pending.fleet.ledger[0].id, accept: true };
  assert.equal(post('reviewEntry', review, 6, driver).status, 403);
  assert.equal(post('reviewEntry', review, 6, finance).revision, 7);
  assert.equal(post('reviewEntry', review, 7, finance).status, 400);
  const { fleet } = post('read', {}, 0, finance);
  assert.equal(fleet.expenses.length, 1);
  assert.equal(fleet.expenses[0].tripId, id);
  assert.equal(fleet.fuelLogs[0].receipt, 'F-01');
  const view = post('read', {}, 0, driver).fleet;
  assert.equal(view.ledger[0].status, 'Approved');
  assert.deepEqual(view.expenses, []);
});

test('the worker stores proofs, bills and payments while the customer only sees shipment milestones', async () => {
  const { vehicleCode } = await import('../frontend/src/domain/fleet.js');
  const { post, trip } = worker();
  const driver = 'driver@example.com';
  post('setRole', { email: driver, role: 'Driver', driverId: trip.driverId }, 2);
  const assigned = post('dispatch', trip, 3).fleet.trips[0];
  const id = assigned.id;
  const { key } = post('share', { id, hours: 1 }, 4).fleet.trips[0].share;
  post('setTerms', { id, customer: 'Demo Co', freight: 8000, requireProof: true }, 5);
  post('acceptTrip', { id }, 6, driver);
  post('checkIn', { id, code: vehicleCode(assigned) }, 7, driver);
  assert.equal(post('deliverTrip', { id }, 8, driver).status, 400);
  post('saveProof', { id, name: 'Recipient', place: 'Depot', sign: 'data:image/png;base64,AAAA' }, 8, driver);
  post('deliverTrip', { id }, 9, driver);
  const bill = post('invoice', { id, due: '2099-12-31' }, 10);
  assert.equal(bill.fleet.trips[0].invoice.total, 8000);
  assert.equal(post('payment', { id, amount: 2000, note: 'Test 1' }, 11).revision, 12);
  const view = post('read', {}, 0, driver).fleet;
  assert.equal(view.proofs[0].name, 'Recipient');
  assert.deepEqual(view.ledger, []);
  for (const field of ['invoice', 'share', 'customer', 'freight']) assert.equal(view.trips[0][field], undefined);
  const { shipment } = post('track', { key });
  assert.equal(shipment.status, 'Delivered');
  assert.equal(shipment.progress, 100);
  assert.doesNotMatch(JSON.stringify(shipment), /Demo Co|Recipient|Alex|Test 1/);
  post('revokeLink', { id }, 12);
  assert.equal(post('track', { key }).shipment, null);
});

test('safety staff can renew a document and set a service plan while the driver records the inspection', () => {
  const { post, trip } = worker();
  const safety = 'safety@example.com';
  const driver = 'driver@example.com';
  post('setRole', { email: safety, role: 'Safety Officer' }, 2);
  post('setRole', { email: driver, role: 'Driver', driverId: trip.driverId }, 3);
  const doc = { asset: trip.vehicleId, name: 'Permit', reference: 'SAMPLE', expiry: '2000-01-01', block: true };
  post('saveDocument', doc, 4, safety);
  assert.equal(post('dispatch', trip, 5).status, 400);
  post('saveDocument', { ...doc, expiry: '2099-04-01' }, 5, safety);
  post('servicePlan', { asset: trip.vehicleId, interval: 5000, nextKm: 5000 }, 6, safety);
  const { id } = post('dispatch', trip, 7).fleet.trips[0];
  const checks = { id, tyres: 'Pass', brakes: 'Pass', lights: 'Pass', body: 'Pass' };
  assert.equal(post('inspect', checks, 8, safety).status, 403);
  assert.equal(post('inspect', checks, 8, driver).revision, 9);
  const { fleet } = post('read', {}, 0, safety);
  assert.equal(fleet.vehicles[0].plan.nextKm, 5000);
  assert.equal(fleet.documents.length, 1);
  assert.equal(fleet.inspections[0].tripId, id);
  assert.equal(fleet.trips[0].inspection, 'Pass');
});
