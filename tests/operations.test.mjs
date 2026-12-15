import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleFleet } from '../frontend/src/domain/demo.js';
import { applyAction, vehicleCode } from '../frontend/src/domain/fleet.js';
import { account, chargeFor, matches, publicTrip } from '../frontend/src/domain/operations.js';
import { answer, health, parseSlip, reminders, scorecard } from '../frontend/src/domain/insights.js';
import { languages } from '../frontend/src/domain/driverLanguages.js';

const now = '2026-12-15T08:00:00Z';
const today = '2026-12-15';
const later = minutes => new Date(Date.parse(now) + minutes * 60000).toISOString();
const proof = { name: 'Test recipient', place: 'Surat', sign: 'data:image/png;base64,AAAA' };
const fuel = { category: 'Fuel', amount: '6175', liters: '65', distance: '300', reference: 'F-01', note: 'Depot' };
const waiting = { arrival: later(-360), departure: now, free: 2, rate: 500, note: 'Gate record' };
const passed = { tyres: 'Pass', lights: 'Pass', body: 'Pass', brakes: 'Pass' };

function fixture(tripId = 'route-2') {
  const { fleet } = sampleFleet(Date.parse(now));
  const trip = fleet.trips.find(t => t.id === tripId);
  let n = 0;
  function run(action, data = {}, time = now) {
    const id = 'test-' + ++n;
    return applyAction(fleet, action, { id: trip.id, ...data }, id, time, {}, '', 'issued-' + id);
  }
  return { fleet, trip, run, totals: () => account(fleet, trip) };
}

test('assistant answers trip, fuel, earnings and Hindi daily questions from the records', () => {
  const { fleet } = fixture();
  const ask = q => answer(fleet, q, today);
  assert.equal(ask('Pending deliveries')[0], 'Awaiting delivery · 3');
  assert.deepEqual(ask('TRIP-104'), ['TRIP-104', 'Pune → Mumbai', 'Draft', 'Unassigned', 'Booked costs ₹0']);
  assert.deepEqual(ask('TRIP-999'), ['Trip unavailable.']);
  assert.match(ask('Fuel exceptions')[1], /22 L \/ 15 L/);
  assert.equal(ask('Which truck earned the most money?')[1], 'MH12 QA 8215 · ₹25,910');
  assert.deepEqual(ask('कल का सारांश'), ['2026-12-14 · IST', 'पूरी यात्राएँ · 1', 'भाड़ा · ₹28,000', 'खर्च · ₹2,090']);
  assert.ok(ask('Service watch').some(s => s.includes('In workshop')));
});

test('proof requirements prevent premature delivery and preserve a single receipt', () => {
  const { fleet, trip, run } = fixture();
  run('setTerms', { customer: 'Demo', freight: 28000, requireProof: true });
  assert.throws(() => run('deliverTrip'), /Record proof/);
  assert.throws(() => run('saveProof', { ...proof, sign: '' }), /photo or signature/);
  assert.throws(() => run('saveProof', { ...proof, image: 'data:image/gif;base64,AAAA' }), /JPEG or PNG/);
  run('saveProof', proof);
  assert.equal(trip.status, 'In Transit');
  assert.equal(trip.proofAt, now);
  run('deliverTrip');
  assert.throws(() => run('saveProof', proof), /already recorded/);
  assert.equal(fleet.proofs.length, 1);
  assert.equal(fleet.proofs[0].tripId, trip.id);
});

test('only approved, linked claims reduce contribution and company-paid claims leave Khata untouched', () => {
  const { run, totals } = fixture();
  run('setTerms', { freight: '1000.50', customer: 'Demo' });
  run('claim', { ...fuel, amount: 250.25, category: 'Toll', driverPaid: false });
  assert.equal(totals().cost, 0);
  const entry = totals().rows[0].id;
  run('reviewEntry', { entry, accept: true });
  assert.equal(totals().profit, 750.25);
  assert.equal(totals().margin, 75);
  assert.equal(totals().balance, 0);
  assert.throws(() => run('reviewEntry', { entry, accept: true }), /pending item/);
});

test('return orders require both cities and capacity, rank by earnings and produce one draft', () => {
  const { fleet, trip, run } = fixture('route-1');
  for (const change of [{ weight: 9501 }, { source: 'Delhi' }, { destination: 'Delhi' }, { rate: 9900 }, { rate: 8100 }]) {
    run('addLoad', { ...fleet.loads.at(-1), source: 'pune', destination: 'Mumbai', ...change });
  }
  const orders = matches(fleet, trip);
  assert.deepEqual(orders.map(l => l.rate), [9900, 8100]);
  const loadId = orders[0].id;
  run('bookReturn', { loadId });
  const draft = fleet.trips[0];
  assert.equal(draft.returnOf, trip.id);
  assert.equal(draft.status, 'Draft');
  assert.equal(draft.freight, 9900);
  assert.equal(draft.vehicleId, undefined);
  assert.throws(() => run('bookReturn', { loadId }), /used or incompatible/);
});

test('required vehicle and driver documents block assignment and departure until renewed', () => {
  const { fleet, run } = fixture('oversize');
  const plan = { source: 'Pune', destination: 'Mumbai', cargoWeight: 1200, distance: 150, vehicleId: 'truck-4', driverId: 'driver-3' };
  const doc = { asset: plan.vehicleId, name: 'Insurance', reference: 'I1', expiry: '2026-12-14', block: true };
  run('saveDocument', doc);
  assert.throws(() => run('dispatch', plan), /document has expired/);
  run('saveDocument', { ...doc, expiry: today });
  assert.equal(fleet.documents.length, 1);
  run('dispatch', plan);
  run('acceptTrip');
  const code = vehicleCode(fleet.trips.find(t => t.id === 'oversize'));
  const permit = { ...doc, asset: plan.driverId, name: 'Permit' };
  run('saveDocument', permit);
  assert.throws(() => run('checkIn', { code }), /document has expired/);
  run('saveDocument', { ...permit, expiry: '2027-01-15' });
  assert.deepEqual(reminders(fleet, today).docs.map(d => d.reference), ['I1']);
  run('checkIn', { code });
});

test('receipt parsing distinguishes the diesel rate, currency and volume and preserves reference hyphens', () => {
  const text = 'Test pump\nBill No. IN-222\nDiesel Rate Rs. 95.00\nQty 65.0 L\nTotal INR 6,175.00';
  assert.deepEqual(parseSlip(text), { amount: '6175.00', liters: '65.0', reference: 'IN-222', note: 'Test pump' });
  assert.equal(parseSlip('Diesel rate 95.00').liters, '');
  assert.equal(parseSlip('12.5 LTR\nAmount 1200').liters, '12.5');
  assert.deepEqual(parseSlip(''), { amount: '', liters: '', reference: '', note: '' });
});

test('rejected slips can be corrected while duplicate active receipts cannot be booked twice', () => {
  const { fleet, trip, run, totals } = fixture();
  run('claim', fuel);
  assert.throws(() => run('claim', { ...fuel, id: 'route-1', reference: ' f-01 ' }), /already in use/);
  run('reviewEntry', { entry: totals().rows[0].id, accept: false });
  assert.equal(totals().profit, 28000);
  run('claim', fuel);
  run('reviewEntry', { entry: totals().rows[0].id, accept: true });
  assert.equal(fleet.fuelLogs[0].tripId, trip.id);
  assert.equal(fleet.fuelLogs[0].receipt, fuel.reference);
  assert.equal(totals().cost, 6175);
  assert.equal(totals().costs.length, 1);
});

test('health forecast uses the latest inspection and rolls the interval forward after service', () => {
  const { fleet, run } = fixture();
  const v = fleet.vehicles.find(x => x.id === 'truck-3');
  run('servicePlan', { asset: v.id, nextKm: v.odometer, interval: 6000 });
  assert.equal(health(fleet, v).decision, 'In workshop');
  run('completeMaintenanceLog', { id: 'service', cost: '4500' });
  assert.equal(health(fleet, v).km, 6000);
  assert.equal(health(fleet, v).decision, 'On schedule');
  run('servicePlan', { asset: v.id, nextKm: v.odometer + 500, interval: 6000 });
  assert.equal(health(fleet, v).decision, 'Book service soon');
});

test('scorecards group by IST assignment month, count on-time trips and award recognition once', () => {
  const { fleet, trip, run } = fixture();
  const driver = fleet.drivers.find(d => d.id === trip.driverId);
  trip.assignedAt = '2026-11-30T19:00:00Z'; // Dec 1 in India.
  run('setZone', { lat: 21, lon: 72, radius: 2, eta: later(10) });
  run('claim', fuel);
  run('reviewEntry', { entry: fleet.ledger[0].id, accept: true });
  run('deliverTrip');
  run('completeTrip');
  run('reward', { note: 'Careful delivery' });
  assert.throws(() => run('reward', { note: 'Second' }), /recognition/);
  const card = scorecard(fleet, driver, '2026-12');
  assert.equal(card.accepted, 1);
  assert.equal(card.rated, 1);
  assert.equal(card.onTime, 1);
  assert.equal(card.fuel, 21.7);
  assert.deepEqual(card.rewards, ['Careful delivery']);
  assert.equal(scorecard(fleet, driver, '2026-11').done.length, 0);
});

test('shipment links show just the shipment until expiry, replacement or revocation', () => {
  const { trip, run } = fixture();
  assert.throws(() => run('share', { hours: 169 }), /valid number/);
  run('share', { hours: 1 });
  const first = trip.share.key;
  const shipment = publicTrip(trip, now);
  assert.equal(shipment.number, 'TRIP-103');
  assert.deepEqual(Object.keys(shipment).sort(), ['arrival','delay','destination','eta','expires','history','number','progress','source','status']);
  assert.deepEqual(Object.keys(shipment.history[0]).sort(), ['status','time']);
  assert.equal(publicTrip(trip, later(60)), null);
  run('share', { hours: 2 });
  assert.notEqual(trip.share.key, first);
  run('deliverTrip');
  assert.equal(publicTrip(trip, now).progress, 100);
  run('revokeLink');
  assert.equal(publicTrip(trip, now), null);
});

test('geofence distinguishes stops, entry, exit and delay without repeated alerts', () => {
  const { fleet, trip, run } = fixture();
  const point = { lat: 21, lon: 72, simulated: true };
  const away = { ...point, lat: 21.1 };
  assert.throws(() => run('signal', point), /Set a zone/);
  run('setZone', { ...point, radius: 1, eta: later(60) });
  run('signal', away);
  run('signal', away, later(31));
  assert.equal(trip.lastSignal.warning, 'Stopped over 30 minutes');
  assert.equal(run('signal', point, later(32)), 'Entered destination');
  const n = fleet.notifications.length;
  assert.equal(run('signal', point, later(33)), 'Inside zone');
  assert.equal(fleet.notifications.length, n);
  assert.equal(run('signal', away, later(34)), 'Left destination');
  assert.equal(trip.lastSignal.warning, 'Moving away from destination');
  run('signal', away, later(61));
  assert.equal(trip.lastSignal.warning, 'Past expected arrival');
  assert.equal(fleet.signals.length, 6);
});

test('Khata tracks cash returned and reimbursed independently of expense totals', () => {
  const { run, totals } = fixture();
  const cash = (kind, amount) => run('cash', { kind, amount, note: 'Demo cash' });
  cash('Advance', 10000);
  cash('Return', 5000);
  assert.throws(() => cash('Return', 5001), /exceeds/);
  run('claim', fuel);
  assert.equal(totals().balance, 5000);
  run('reviewEntry', { entry: totals().rows[0].id, accept: true });
  assert.equal(totals().balance, -1175);
  assert.throws(() => cash('Reimbursement', 1176), /exceeds/);
  cash('Reimbursement', 1175);
  assert.equal(totals().balance, 0);
  assert.equal(totals().profit, 21825);
});

test('billing locks terms, reconciles deposits, rejects overpayments and clears reminders', () => {
  const { fleet, trip, run, totals } = fixture();
  const issue = () => run('invoice', { due: '2026-12-20' });
  run('deliverTrip');
  assert.throws(issue, /evidence/);
  run('saveProof', proof);
  run('detention', waiting);
  assert.throws(issue, /waiting charges/);
  run('reviewEntry', { entry: totals().rows[0].id, accept: true });
  assert.throws(() => run('invoice', { due: '2026-12-01' }), /precede/);
  issue();
  assert.equal(trip.invoice.total, 30000);
  assert.throws(issue, /one invoice/);
  assert.throws(() => run('setTerms', { customer: 'Other', freight: 5 }), /issued invoice/);
  run('payment', { amount: 4000.25, note: 'Ref-1' });
  assert.throws(() => run('payment', { amount: 4000, note: 'REF-1' }), /already recorded/);
  assert.throws(() => run('payment', { amount: 26000, note: 'Ref-2' }), /exceeds/);
  assert.equal(totals().due, 25999.75);
  assert.equal(reminders(fleet, today).dues.length, 0);
  run('reminder', { date: today });
  assert.deepEqual(reminders(fleet, today).dues, [trip]);
  assert.equal(answer(fleet, 'Invoices due', today)[1], 'INV-TRIP-103 · ₹25,999.75');
  run('payment', { amount: 25999.75, note: 'Ref-2' });
  assert.equal(totals().due, 0);
  assert.equal(reminders(fleet, today).dues.length, 0);
});

test('all six driver languages provide the same journey and voice controls', () => {
  assert.deepEqual(Object.keys(languages), ['en-IN', 'hi-IN', 'mr-IN', 'gu-IN', 'ta-IN', 'te-IN']);
  for (const labels of Object.values(languages)) {
    assert.equal(labels.length, 16);
    assert.ok(labels.every(text => text.trim()));
    assert.notEqual(labels[5], labels[8]);
  }
});

test('detention is prorated, respects the free allowance and needs approval exactly once', () => {
  const { run, totals } = fixture();
  assert.equal(chargeFor(now, later(120), 2, 500), 0);
  assert.equal(chargeFor(now, later(135), 2, 500), 125);
  assert.throws(() => chargeFor(now, later(-1), 0, 500), /Departure/);
  run('detention', waiting);
  assert.equal(totals().waiting, 0);
  assert.throws(() => run('detention', waiting), /existing charge/);
  run('reviewEntry', { entry: totals().rows[0].id, accept: true });
  assert.equal(totals().waiting, 2000);
  assert.equal(totals().cost, 0);
});

test('inspection faults hold QR departure until a fresh pass, retaining the fault record', () => {
  const { fleet, trip, run } = fixture('route-0');
  const truck = fleet.vehicles.find(v => v.id === trip.vehicleId);
  assert.throws(() => run('inspect', { lights: 'Pass' }), /four checks/);
  run('inspect', { ...passed, lights: 'Issue', note: 'Left light' });
  assert.equal(health(fleet, truck).decision, 'Inspection issue');
  run('acceptTrip');
  const code = vehicleCode(trip);
  assert.throws(() => run('checkIn', { code }), /inspection fault/);
  run('inspect', passed);
  assert.deepEqual(health(fleet, truck).faults, []);
  run('checkIn', { code });
  assert.throws(() => run('inspect', passed), /precede departure/);
  assert.deepEqual(fleet.inspections.map(i => i.faults), [[], ['lights']]);
});
