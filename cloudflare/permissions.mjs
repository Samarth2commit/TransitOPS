// The Apps Script build also uses these rules for the optional Sheets backend.
export function scopeFleet(fleet, member, actorId) {
  const view = { ...fleet };
  if (member.role !== 'Fleet Manager') {
    view.members = [];
    view.trips = fleet.trips.map(({qrIssue, share, ...trip}) => trip);
    view.drivers = fleet.drivers.map(({id, name, license, category, status, expiryDate, score, tripsCompleted}) => ({id, name, license, category, status, expiryDate, score, tripsCompleted}));
  }
  if (member.role === 'Driver') {
    view.trips = view.trips.filter(t=>member.driverId && t.driverId === member.driverId);
    view.notifications = fleet.notifications.filter(n=>n.channel === 'In-app' && view.trips.some(t=>t.id===n.tripId));
    for(const key of ['ledger','inspections','proofs','signals'])view[key]=fleet[key].filter(r=>view.trips.some(t=>t.id===r.tripId));
    view.ledger=view.ledger.filter(l=>['Claim','Advance','Return','Reimbursement'].includes(l.kind));
    view.trips=view.trips.map(({invoice,customer,freight,reminder,...t})=>t);
    for (const key of ['documents','loads','vehicles','drivers','maintenanceLogs','expenses','fuelLogs']) view[key] = [];
  }
  view.notifications = view.notifications.map(({readBy, ...n}) => ({...n, readAt: readBy?.includes(actorId) || false}));
  return view;
}

export function permitted(member, action, data, fleet) {
  if (member.role === 'Driver' && !member.driverId) return false;
  if (action === 'markRead') return true;
  if (member.role === 'Fleet Manager') return !['acceptTrip','rejectTrip','checkIn','deliverTrip'].includes(action);
  if (member.role === 'Driver') return ['inspect','claim','saveProof','signal','acceptTrip','rejectTrip','checkIn','deliverTrip'].includes(action) &&
    fleet.trips.some(t=>t.id===data.id && t.driverId===member.driverId);
  if (member.role === 'Safety Officer') return ['servicePlan','saveDocument','addMaintenanceLog','completeMaintenanceLog','toggleDriverSuspension'].includes(action);
  if (member.role === 'Financial Analyst') return ['setTerms','detention','claim','reviewEntry','cash','invoice','payment','reminder','addExpense','logFuelEntry','reviewFuel'].includes(action);
  return false;
}
