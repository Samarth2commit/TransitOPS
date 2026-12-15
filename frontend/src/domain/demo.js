import { extendFleet } from './operations.js';
import { applyAction, emptyFleet, vehicleCode } from './fleet.js';

const demoKey = 'transitops_local_demo_v2';

export function sampleFleet(clock = Date.now()) {
  const fleet = emptyFleet();
  const time = minutes => new Date(clock - minutes * 60000).toISOString();
  const add = (action, data, id, ago = 0) => applyAction(fleet, action, data, id, time(ago));
  const trucks = [
    ['MH12 AB 1234', 'Tata 407', 3500, 12, 'Pune • Chakan A3'],
    ['MH04 LK 7512', 'Eicher Pro 3015', 9500, 21, 'Bhiwandi • Bay 4'],
    ['MH15 FT 6021', 'Tata Ultra', 5600, 17, 'Nashik • Satpur 6'],
    ['GJ05 CP 2984', 'BharatBenz 1917', 12000, 24, 'Surat • Gate 5'],
    ['MH14 JD 4350', 'Ashok Leyland Dost', 1500, 9, 'Pune • Chakan B2'],
    ['MH12 QA 8215', 'Mahindra Bolero', 1700, 10, 'Pune • Chakan A5'],
    ['MH43 VF 0710', 'Tata Ace', 900, 8, 'Navi Mumbai • Bay 2'],
    ['MH20 LT 5421', 'Eicher Pro 2049', 2600, 13, 'Pune • Chakan C1']
  ];
  trucks.forEach(([reg, model, capacity, avgFuel, parking], i) => add('addVehicle', {
    reg, model, name: model, type: capacity <= 3500 ? 'Light truck' : 'Heavy truck', capacity, avgFuel, parking, odometer: 24000 + i * 6840, cost: 580000 + capacity * 180, year: 2024
  }, 'truck-' + i));
  ['Amit Verma', 'Javed Khan', 'Kiran Patil', 'Arjun Shah', 'Asha Nair', 'Dev Joshi', 'Manoj Pawar', 'Neha Singh'].forEach((name, i) =>
    add('addDriver', { name, license: 'SAMPLE-0' + i, email: 'driver' + i + '@example.com', expiryDate: i === 6 ? '2025-06-01' : '2035-04-30', score: 98 - i }, 'driver-' + i));
  function journey(i, source, destination, distance, cargoWeight, ago, complete) {
    const id = 'route-' + i;
    add('dispatch', { source, destination, distance, cargoWeight, vehicleId: 'truck-' + i, driverId: 'driver-' + i }, id, ago + 15);
    if (!ago) return;
    add('acceptTrip', { id }, '', ago + 10);
    add('checkIn', { id, code: vehicleCode(fleet.trips[0]) }, '', ago);
    if (complete) {
      add('deliverTrip', { id }, '', ago - 230);
      add('completeTrip', { id }, '', ago - 245);
    }
  }
  journey(5, 'Mumbai', 'Pune', 150, 850, 1640, true);
  add('logFuelEntry', { vehicleId: 'truck-5', distance: 150, liters: 22 }, 'fuel-5', 1320);
  add('logFuelEntry', { vehicleId: 'truck-4', distance: 240, liters: 22 }, 'fuel-4', 370);
  add('addMaintenanceLog', { vehicleId: 'truck-3', type: 'Brake inspection', description: 'Inspect pads before release', cost: 4500 }, 'service', 180);
  journey(1, 'Mumbai', 'Pune', 150, 6400, 95);
  journey(2, 'Nashik', 'Surat', 235, 4200, 110);
  add('saveDraft', { source: 'Pune', destination: 'Mumbai', distance: 150, cargoWeight: 13000 }, 'oversize', 25);
  journey(0, 'Pune Logistics Depot', 'Nashik Industrial Zone', 210, 450, 0);
  fleet.loads.push({id:'sample-return',customer:'Konkan Foods',source:'Mumbai',destination:'Pune',weight:1200,distance:150,rate:8500,cost:1500});
  fleet.documents.push({id:'sample-doc',asset:'truck-4',name:'Insurance',reference:'DEMO-42',expiry:time(-14400).slice(0,10),block:false});
  fleet.trips.forEach(t=>{ t.customer='Sahyadri Traders';t.freight=28000; });
  fleet.expenses.find(e=>e.vehicleId==='truck-5').tripId='route-5';
  fleet.notifications.filter(item => item.channel === 'In-app').slice(4).forEach(item => { item.readAt = time(12); });
  return { fleet, revision: 0, channels: {} };
}

export function readDemo() {
  const saved = localStorage.getItem(demoKey);
  if (saved) { const snapshot=JSON.parse(saved);extendFleet(snapshot.fleet);return snapshot; }
  const snapshot = sampleFleet();
  localStorage.setItem(demoKey, JSON.stringify(snapshot));
  return snapshot;
}

export function updateDemo(action, data, revision) {
  const snapshot = readDemo();
  if (snapshot.revision !== revision) throw new Error('Demo changed in another tab. Refresh before saving.');
  const now = new Date().toISOString();
  const message = applyAction(snapshot.fleet, action, data, 'demo-' + crypto.randomUUID(), now, {}, '', crypto.randomUUID());
  snapshot.revision++;
  localStorage.setItem(demoKey, JSON.stringify(snapshot));
  return { ...snapshot, message };
}

export function resetDemo() {
  const snapshot = sampleFleet();
  snapshot.revision = readDemo().revision + 1;
  localStorage.setItem(demoKey, JSON.stringify(snapshot));
  return snapshot;
}
