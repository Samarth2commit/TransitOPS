import { operate, canAssign, extendFleet } from './operations.js';
export function emptyFleet() {
  return extendFleet({ vehicles: [], drivers: [], trips: [], maintenanceLogs: [], fuelLogs: [], expenses: [], notifications: [], members: [] });
}

function ensure(valid, message) {
  if (!valid) throw new Error(message);
}

function text(value, label, maxLength = 120) {
  ensure(typeof value === 'string' && value.trim() && value.length <= maxLength, `Enter a valid ${label}.`);
  return value.trim();
}

function amount(value, label, minimum = 0, maximum = 1e10) {
  const number = Number(value);
  ensure((typeof value === 'number' || (typeof value === 'string' && value.trim())) &&
    Number.isFinite(number) && number >= minimum && number <= maximum, `Enter a valid ${label}.`);
  return number;
}

export function fleetDate(now) {
  return new Date(Date.parse(now) + 330 * 60000).toISOString().slice(0, 10);
}

function addVehicle(fleet, data, id) {
  const reg = text(data.reg, 'registration', 30).toUpperCase();
  ensure(!fleet.vehicles.some(item => item.reg === reg), 'This registration is already in use.');
  const model = text(data.model || 'Commercial vehicle', 'model');
  fleet.vehicles.unshift({
    id, reg, model, parking: data.parking ? text(data.parking, 'parking location') : '', name: text(data.name || `${model} (${reg})`, 'vehicle name', 160),
    type: text(data.type || 'Heavy Truck', 'vehicle type'), status: 'Available',
    capacity: amount(data.capacity, 'payload capacity', 1), odometer: amount(data.odometer || 0, 'odometer'),
    cost: amount(data.cost || 0, 'cost'), avgFuel: amount(data.avgFuel || 8.5, 'fuel rate', 0.1, 1000),
    year: amount(data.year || new Date().getFullYear(), 'year', 1900, 2100)
  });
  return `${reg} added to the fleet.`;
}

function addDriver(fleet, data, id) {
  const license = text(data.license, 'licence', 50).toUpperCase();
  ensure(!fleet.drivers.some(item => item.license === license), 'This licence is already registered.');
  const expiryDate = text(data.expiryDate, 'expiry date');
  ensure(/^\d{4}-\d{2}-\d{2}$/.test(expiryDate) && Number.isFinite(Date.parse(expiryDate)) &&
    new Date(expiryDate).toISOString().startsWith(expiryDate), 'Enter a valid licence expiry date.');
  const email = data.email ? text(data.email, 'email', 254) : '';
  const phone = data.phone ? text(data.phone, 'phone number', 30).replace(/[\s()-]/g, '') : '';
  ensure(!email || /^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(email), 'Enter one valid driver email address.');
  ensure(!data.whatsapp || /^\+[1-9]\d{7,14}$/.test(phone), 'WhatsApp needs a phone number with country code, such as +91.');
  const name = text(data.name, 'driver name');
  fleet.drivers.unshift({
    id, name, license, expiryDate, email, phone, whatsapp: data.whatsapp === true,
    category: text(data.category || 'Heavy Commercial', 'licence category'),
    score: amount(data.score ?? 90, 'safety score', 0, 100), status: 'Available', tripsCompleted: 0
  });
  return `${name} added to the roster.`;
}

export function vehicleCode(trip) {
  return JSON.stringify({ type: 'TransitOPS.vehicle.v1', tripId: trip.id, vehicleId: trip.vehicleId, issue: trip.qrIssue });
}

function recordStage(trip, status, time) {
  trip.status = status;
  trip.history.push({ status, time });
}

function notify(fleet, trip, driver, now, channels) {
  const event = trip.status;
  const message = ['TransitOPS ' + trip.tripNumber, event, trip.source + ' → ' + trip.destination, trip.vehicleReg || 'Unassigned', trip.cargoWeight + ' kg'].join(' · ');
  const base = { tripId: trip.id, message, event, time: now, severity: event === 'Rejected' ? 'danger' : 'info' };
  const key = trip.id + '-' + trip.history.length;
  fleet.notifications.unshift({ ...base, id: 'app-' + key, recipient: 'Fleet team', channel: 'In-app', status: 'recorded' });
  if (!['Assigned', 'In Transit', 'Completed'].includes(event)) return;
  for (const [channel, configured] of [['Email', driver.email], ['WhatsApp', driver.whatsapp]]) {
    if (!configured) continue;
    const status = channels[channel.toLowerCase()] ? 'pending' : 'disabled';
    fleet.notifications.unshift({ ...base, id: channel + '-' + key, recipient: driver.name, channel, status });
  }
}

function planTrip(fleet, action, data, id, now, channels, issue) {
  const existing = data.id && fleet.trips.find(item => item.id === data.id);
  ensure(!data.id || existing?.status === 'Draft', 'Choose an open draft.');
  const trip = existing || { id, tripNumber: 'TRIP-' + (101 + fleet.trips.length), history: [], createdAt: now };
  const details = {
    source: text(data.source, 'pickup'), destination: text(data.destination, 'destination'),
    cargoWeight: amount(data.cargoWeight, 'cargo weight', 0.01), distance: amount(data.distance, 'distance', 0.1),
    parking: data.parking ? text(data.parking, 'parking location') : ''
  };
  if (action === 'dispatch') {
    const vehicle = fleet.vehicles.find(item => item.id === data.vehicleId);
    const driver = fleet.drivers.find(item => item.id === data.driverId);
    ensure(vehicle?.status === 'Available', 'Vehicle unavailable. Choose another vehicle.');
    ensure(driver?.status === 'Available', 'Driver unavailable. Choose another driver.');
    ensure(canAssign(fleet,vehicle.id,fleetDate(now)) && canAssign(fleet,driver.id,fleetDate(now)), 'A required document has expired.');
    ensure(driver.expiryDate >= fleetDate(now), 'The driver’s licence has expired.');
    ensure(details.cargoWeight <= vehicle.capacity, 'Cargo exceeds vehicle capacity.');
    Object.assign(trip, details, {
      vehicleId: vehicle.id, vehicleReg: vehicle.reg, vehicleName: vehicle.name,
      driverId: driver.id, driverName: driver.name, startOdometer: vehicle.odometer,
      parking: details.parking || vehicle.parking || details.source, assignedAt: now, qrIssue: issue
    });
    if (!existing) recordStage(trip, 'Draft', now);
    recordStage(trip, 'Assigned', now);
    driver.status = vehicle.status = 'Assigned';
    notify(fleet, trip, driver, now, channels);
  } else {
    Object.assign(trip, details);
    if (!existing) recordStage(trip, 'Draft', now);
  }
  if (!existing) fleet.trips.unshift(trip);
  return trip.tripNumber + (action === 'dispatch' ? ' assigned. Waiting for driver acceptance.' : ' saved as draft.');
}

function changeTrip(fleet, action, data, now, channels) {
  const trip = fleet.trips.find(item => item.id === data.id);
  ensure(trip, 'Trip not found.');
  const vehicle = fleet.vehicles.find(item => item.id === trip.vehicleId);
  const driver = fleet.drivers.find(item => item.id === trip.driverId);
  const status = trip.status;
  if (action === 'cancelTrip' || action === 'rejectTrip') {
    ensure(action === 'rejectTrip' ? status === 'Assigned' : ['Draft', 'Assigned', 'Driver Accepted'].includes(status), 'This trip can no longer be cancelled or rejected.');
    recordStage(trip, action === 'rejectTrip' ? 'Rejected' : 'Cancelled', now);
    delete trip.share;
    if (vehicle && driver) driver.status = vehicle.status = 'Available';
  } else if (action === 'acceptTrip') {
    ensure(status === 'Assigned' && vehicle?.status === 'Assigned' && driver?.status === 'Assigned', 'This assignment is unavailable.');
    ensure(driver.expiryDate >= fleetDate(now), 'The driver’s licence has expired.');
    driver.status = vehicle.status = 'Reserved';
    recordStage(trip, 'Driver Accepted', now);
  } else if (action === 'checkIn') {
    ensure(status === 'Driver Accepted' && vehicle?.status === 'Reserved' && driver?.status === 'Reserved', 'Accept the trip first. A second departure cannot be recorded.');
    ensure(driver.expiryDate >= fleetDate(now), 'The driver’s licence has expired.');
    ensure(trip.inspection !== 'Issue','Resolve the inspection fault before departure.');
    ensure(canAssign(fleet,vehicle.id,fleetDate(now)) && canAssign(fleet,driver.id,fleetDate(now)), 'A required document has expired.');
    ensure(data.code === vehicleCode(trip), 'Wrong QR. Scan the assigned vehicle for this trip.');
    trip.departureGate = text(data.location || trip.parking, 'departure location');
    delete trip.qrIssue;
    trip.checkedInAt = trip.dispatchedAt = now;
    recordStage(trip, 'Vehicle QR Scan', now);
    recordStage(trip, 'In Transit', now);
    driver.status = vehicle.status = 'On Trip';
  } else if (action === 'deliverTrip') {
    ensure(status === 'In Transit', 'Only a journey in transit can be delivered.');
    ensure(!trip.requireProof||trip.proofAt,'Record proof before confirming delivery.');
    trip.deliveredAt = now;
    recordStage(trip, 'Delivered', now);
  } else {
    ensure(status === 'Delivered', 'Confirm delivery before completing this trip.');
    const endOdometer = amount(data.endOdometer ?? trip.startOdometer + trip.distance, 'return odometer', trip.startOdometer);
    const actualFuel = amount(data.fuelUsed || 0, 'fuel used');
    const returnGate = data.location ? text(data.location, 'return location') : '';
    Object.assign(trip, { endOdometer, actualFuel, returnGate, completedAt: now });
    recordStage(trip, 'Completed', now);
    vehicle.odometer = endOdometer;
    driver.tripsCompleted++;
    driver.status = vehicle.status = 'Available';
  }
  notify(fleet, trip, driver, now, channels);
  return trip.tripNumber + ' · ' + trip.status;
}

function recordExpense(fleet, data, id, date) {
  if (data.vehicleId) ensure(fleet.vehicles.some(item => item.id === data.vehicleId), 'Vehicle not found.');
  fleet.expenses.unshift({
    id, date, vehicleId: data.vehicleId || '', category: text(data.category || 'Other', 'category'),
    amount: amount(data.amount, 'expense amount', 0.01), description: text(data.description || 'Operational expense', 'description', 500)
  });
  return 'Expense recorded.';
}

function maintenance(fleet, action, data, id, date) {
  if (action === 'addMaintenanceLog') {
    const vehicle = fleet.vehicles.find(item => item.id === data.vehicleId);
    ensure(vehicle?.status === 'Available', 'Only available vehicles can enter the shop.');
    const log = {
      id, vehicleId: vehicle.id, vehicleName: vehicle.name, createdAt: date, status: 'In Progress',
      type: text(data.type, 'service type'), description: text(data.description, 'description', 500),
      cost: amount(data.cost || 0, 'cost')
    };
    vehicle.status = 'In Shop';
    fleet.maintenanceLogs.unshift(log);
    return `${vehicle.reg} moved to the shop.`;
  }
  const log = fleet.maintenanceLogs.find(item => item.id === data.id);
  ensure(log?.status === 'In Progress', 'No open service record found.');
  log.cost = amount(data.cost === '' ? log.cost : data.cost, 'final cost');
  log.notes = data.notes ? text(data.notes, 'notes', 500) : '';
  log.status = 'Completed';
  log.completedAt = date;
  const serviced=fleet.vehicles.find(item=>item.id===log.vehicleId);
  serviced.status='Available';serviced.lastServiceKm=serviced.odometer;
  if(serviced.plan)serviced.plan.nextKm=serviced.odometer+serviced.plan.interval;
  if (log.cost) recordExpense(fleet, { vehicleId: log.vehicleId, category: 'Maintenance', amount: log.cost, description: log.type }, id, date);
  return 'Service completed. Vehicle available.';
}

function logFuel(fleet, data, id, now) {
  const vehicle = fleet.vehicles.find(item => item.id === data.vehicleId);
  ensure(vehicle, 'Vehicle not found.');
  const liters = amount(data.liters, 'fuel volume', 0.01);
  const distance = amount(data.distance, 'distance', 1);
  const expectedFuel = Number((distance * vehicle.avgFuel / 100).toFixed(2));
  ensure(expectedFuel > 0, 'Distance too short for a fuel comparison.');
  const deviation = Number(((liters / expectedFuel - 1) * 100).toFixed(1));
  const severity = deviation > 30 ? 'High Risk' : deviation >= 15 ? 'Suspicious' : 'Normal';
  const reason = `${liters} L recorded against ${expectedFuel} L expected over ${distance} km.`;
  const cost = amount(data.cost || Math.round(liters * 95), 'fuel cost', 0.01);
  const date = fleetDate(now);
  fleet.fuelLogs.unshift({ id, date, vehicleId: vehicle.id, vehicleName: vehicle.name, liters, distance, expectedFuel, deviation, cost, severity, reason });
  recordExpense(fleet, { vehicleId: vehicle.id, category: 'Fuel', amount: cost, description: `${liters} L for ${vehicle.reg}` }, `cost-${id}`, date);
  if (severity === 'High Risk') fleet.notifications.unshift({
    id: `alert-${id}`, message: `${vehicle.reg} • ${reason}`, time: now, severity: 'danger', recipient: 'Fleet team', channel: 'In-app', status: 'recorded'
  });
  return `Fuel entry saved. ${severity}.`;
}

export function applyAction(fleet, action, data, id, now, channels = {}, actorId = '', issue = '') {
  extendFleet(fleet);
  const date = fleetDate(now);
  switch (action) {
    case 'setRole': {
      const email = text(data.email, 'team email', 254).toLowerCase();
      ensure(/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/.test(email), 'Enter a valid team email.');
      ensure(['Fleet Manager','Safety Officer','Financial Analyst','Driver','Remove'].includes(data.role), 'Unknown team role.');
      const driverId = data.role === 'Driver' ? data.driverId : '';
      if (data.role === 'Driver') ensure(fleet.drivers.some(d=>d.id === driverId), 'Select the driver for this account.');
      const previous = fleet.members.find(m=>m.email===email);
      fleet.members = fleet.members.filter(m=>m.email!==email);
      if (data.role !== 'Remove') fleet.members.unshift({id: previous?.id || id, email, name: email, role: data.role, driverId});
      return 'Team access updated.';
    }
    case 'markRead': {
      for (const item of fleet.notifications) {
        if (item.channel !== 'In-app' || (data.id && item.id !== data.id)) continue;
        if (actorId) {
          if (!item.readBy) item.readBy = [];
          if (!item.readBy.includes(actorId)) item.readBy.push(actorId);
        } else if (!item.readAt) item.readAt = now;
      }
      return 'Marked as read.';
    }
    case 'reviewFuel': {
      const item = fleet.fuelLogs.find(f=>f.id===data.id);
      ensure(item, 'Fuel record missing.');
      item.reviewedAt = now;
      return 'Fuel anomaly reviewed.';
    }
    case 'addVehicle': return addVehicle(fleet, data, id);
    case 'addDriver': return addDriver(fleet, data, id);
    case 'deleteVehicle': {
      const vehicle = fleet.vehicles.find(item => item.id === data.id);
      ensure(vehicle?.status === 'Available', 'Only available vehicles can be removed.');
      fleet.vehicles = fleet.vehicles.filter(item => item.id !== data.id);
      return `${vehicle.reg} removed.`;
    }
    case 'toggleDriverSuspension': {
      const driver = fleet.drivers.find(item => item.id === data.id);
      ensure(driver && ['Available', 'Suspended'].includes(driver.status), 'Cannot change an assigned driver.');
      driver.status = driver.status === 'Available' ? 'Suspended' : 'Available';
      return `${driver.name} is now ${driver.status}.`;
    }
    case 'saveDraft':
    case 'dispatch': return planTrip(fleet, action, data, id, now, channels, issue);
    case 'acceptTrip':
    case 'rejectTrip':
    case 'deliverTrip':
    case 'checkIn':
    case 'completeTrip':
    case 'cancelTrip': return changeTrip(fleet, action, data, now, channels);
    case 'addMaintenanceLog':
    case 'completeMaintenanceLog': return maintenance(fleet, action, data, id, date);
    case 'logFuelEntry': return logFuel(fleet, data, id, now);
    case 'addExpense': return recordExpense(fleet, data, id, date);
    default: return operate(fleet,action,data,id,now,date,issue,recordExpense,logFuel);
  }
}
