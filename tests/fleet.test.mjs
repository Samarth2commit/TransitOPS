import test from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, emptyFleet, vehicleCode } from '../frontend/src/domain/fleet.js';
import { recommend } from '../frontend/src/domain/dispatch.js';

const now = '2026-12-15T03:00:00.000Z';

function seededFleet() {
  const fleet = emptyFleet();
  applyAction(fleet, 'addVehicle', {
    reg: 'MH12 AB 1234', name: 'Deccan Express', model: 'Cargo 1', capacity: 3500,
    odometer: 24000, avgFuel: 12, year: 2024
  }, 'vehicle-1', now);
  applyAction(fleet, 'addDriver', {
    name: 'Amit Verma', license: 'SAMPLE-01', expiryDate: '2032-12-31', phone: '+919800000000', score: 95
  }, 'driver-1', now);
  return fleet;
}

test('dispatch creates a trip and an in-app audit record', () => {
  const fleet = seededFleet();
  const message = applyAction(fleet, 'dispatch', {
    source: 'Pune Depot', destination: 'Nashik Zone', cargoWeight: 450, distance: 210,
    vehicleId: 'vehicle-1', driverId: 'driver-1'
  }, 'trip-1', now);
  assert.match(message, /assigned/i);
  assert.equal(fleet.trips[0].status, 'Assigned');
  assert.equal(fleet.vehicles[0].status, 'Assigned');
  assert.equal(fleet.drivers[0].status, 'Assigned');
  assert.equal(fleet.notifications[0].channel, 'In-app');
});

test('dispatch refuses over-capacity cargo and expired licences', () => {
  const fleet = seededFleet();
  assert.throws(() => applyAction(fleet, 'dispatch', {
    source: 'Pune Depot', destination: 'Nashik Zone', cargoWeight: 4000, distance: 210,
    vehicleId: 'vehicle-1', driverId: 'driver-1'
  }, 'trip-capacity', now), /capacity/i);
  fleet.drivers[0].expiryDate = '2026-12-14';
  assert.throws(() => applyAction(fleet, 'dispatch', {
    source: 'Pune Depot', destination: 'Nashik Zone', cargoWeight: 450, distance: 210,
    vehicleId: 'vehicle-1', driverId: 'driver-1'
  }, 'trip-expired', now), /expired/i);
});

test('completion returns the vehicle and driver to the available pool', () => {
  const fleet = seededFleet();
  applyAction(fleet, 'dispatch', {
    source: 'Pune Depot', destination: 'Nashik Zone', cargoWeight: 450, distance: 210,
    vehicleId: 'vehicle-1', driverId: 'driver-1'
  }, 'trip-2', now);
  applyAction(fleet, 'acceptTrip', {id:'trip-2'}, '', now);
  applyAction(fleet, 'checkIn', {id:'trip-2', code:vehicleCode(fleet.trips[0])}, '', now);
  applyAction(fleet, 'deliverTrip', {id:'trip-2'}, '', now);
  const message = applyAction(fleet, 'completeTrip', {
    id: 'trip-2', endOdometer: 24210, fuelUsed: 26, location: 'Nashik Depot'
  }, 'completion-1', now);
  assert.match(message, /completed/i);
  assert.equal(fleet.trips[0].status, 'Completed');
  assert.equal(fleet.vehicles[0].status, 'Available');
  assert.equal(fleet.vehicles[0].odometer, 24210);
  assert.equal(fleet.drivers[0].tripsCompleted, 1);
});

test('fuel logging creates an expense and flags a high deviation', () => {
  const fleet = seededFleet();
  applyAction(fleet, 'logFuelEntry', {
    vehicleId: 'vehicle-1', liters: 60, distance: 100, cost: 5700
  }, 'fuel-1', now);
  assert.equal(fleet.fuelLogs[0].severity, 'High Risk');
  assert.equal(fleet.expenses[0].category, 'Fuel');
  assert.equal(fleet.notifications[0].severity, 'danger');
});

test('recommendation only selects available vehicles and licensed drivers', () => {
  const fleet = seededFleet();
  const result = recommend(fleet, { cargoWeight: 450, distance: 210 });
  assert.equal(result.topMatch.vehicle.id, 'vehicle-1');
  assert.equal(result.topMatch.driver.id, 'driver-1');
  assert.ok(result.topMatch.score > 0);
});


const job = { source:'Pune', destination:'Nashik', distance:210, cargoWeight:450, vehicleId:'vehicle-1', driverId:'driver-1' };

test('draft, assignment, acceptance, QR and release follow the seven stages', () => {
  const fleet = seededFleet();
  const id = 'plan';
  const act = (action, data={})=>applyAction(fleet,action,{id,...data},'event',now);
  applyAction(fleet,'saveDraft',{...job,cargoWeight:3900},id,now);
  assert.equal(fleet.vehicles[0].status,'Available');
  act('dispatch',job);
  assert.equal(fleet.trips.length,1);
  const trip = fleet.trips[0];
  const code = vehicleCode(trip);
  assert.throws(()=>act('checkIn',{code}),/Accept/);
  assert.throws(()=>act('completeTrip'),/delivery/);
  act('acceptTrip');
  assert.equal(fleet.vehicles[0].status,'Reserved');
  assert.throws(()=>act('deliverTrip'),/transit/);
  for (const invalid of [trip.id, vehicleCode({...trip,vehicleId:'wrong'}), vehicleCode({...trip,id:'wrong'})]) assert.throws(()=>act('checkIn',{code:invalid}),/Wrong QR/);
  act('checkIn',{code});
  assert.throws(()=>act('checkIn',{code}),/second/);
  assert.throws(()=>act('cancelTrip'),/cancelled/);
  act('deliverTrip');
  assert.equal(fleet.vehicles[0].status,'On Trip');
  act('completeTrip');
  assert.throws(()=>act('completeTrip'),/delivery/);
  assert.deepEqual(trip.history.map(h=>h.status),['Draft','Assigned','Driver Accepted','Vehicle QR Scan','In Transit','Delivered','Completed']);
});

test('double booking and servicing are blocked until rejection or cancellation',()=>{
  for (const action of ['rejectTrip','cancelTrip']) {
    const fleet = seededFleet();
    applyAction(fleet,'dispatch',job,'trial',now);
    if (action==='cancelTrip') applyAction(fleet,'acceptTrip',{id:'trial'},'',now);
    assert.throws(()=>applyAction(fleet,'dispatch',job,'other',now),/unavailable/);
    assert.throws(()=>applyAction(fleet,'addMaintenanceLog',job,'log',now),/available/);
    assert.throws(()=>applyAction(fleet,'toggleDriverSuspension',{id:job.driverId},'',now),/assigned/);
    assert.ok(recommend(fleet,job).error);
    applyAction(fleet,action,{id:'trial'},'',now);
    applyAction(fleet,'dispatch',job,'other',now);
    assert.equal(fleet.trips.length,2);
  }
});

test('expiry at midnight in India prevents a previously accepted departure',()=>{
  const fleet = seededFleet();
  fleet.drivers[0].expiryDate = '2026-12-15';
  applyAction(fleet,'dispatch',job,'trial',now);
  applyAction(fleet,'acceptTrip',{id:'trial'},'',now);
  assert.throws(()=>applyAction(fleet,'checkIn',{id:'trial',code:vehicleCode(fleet.trips[0])},'','2026-12-15T18:30:00Z'),/expired/);
});

test('simulated dataset contains actionable exceptions and no external submissions',async()=>{
  const {sampleFleet}=await import('../frontend/src/domain/demo.js');
  const {fleet}=sampleFleet(Date.parse(now));
  assert.equal(fleet.vehicles.length,8);
  assert.equal(fleet.trips.filter(t=>t.status==='In Transit').length,2);
  assert.ok(fleet.notifications.every(n=>['recorded','disabled'].includes(n.status)));
  assert.ok(fleet.notifications.some(n=>!n.readAt && n.channel==='In-app'));
  applyAction(fleet,'markRead',{},'',now);
  assert.ok(fleet.notifications.every(n=>n.channel!=='In-app'||n.readAt));
  applyAction(fleet,'reviewFuel',{id:'fuel-5'},'',now);
  assert.ok(fleet.fuelLogs.find(f=>f.id==='fuel-5').reviewedAt);
});
