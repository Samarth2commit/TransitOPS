const columns = ['Collection', 'Record ID', 'Reference', 'Details', 'Status', 'Record JSON'];

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function setup() {
  const properties = PropertiesService.getScriptProperties().getProperties();
  if (!properties.SHEET_ID || !properties.SHEETS_SECRET || properties.SHEETS_SECRET.length < 32) {
    throw new Error('Set SHEET_ID and a SHEETS_SECRET of at least 32 characters in Script Properties.');
  }
  const book = SpreadsheetApp.openById(properties.SHEET_ID);
  if (book.getSheetByName('TransitOPS')) return;
  const sheet = book.insertSheet('TransitOPS');
  sheet.getRange(1, 1, 2, columns.length).setValues([
    ['Revision', 0, 'Updated by', '', 'Updated at', ''], columns
  ]);
  sheet.getRange(2, 1, 1, columns.length).setBackground('#10243b').setFontColor('#ffffff').setFontWeight('bold');
  sheet.setFrozenRows(2);
  sheet.setColumnWidths(1, columns.length, 165);
  sheet.setColumnWidth(4, 360);
  sheet.hideColumns(6);
  if (properties.ENABLE_EMAIL === 'true') MailApp.getRemainingDailyQuota();
}

function loadFleet(sheet) {
  const rows = sheet.getDataRange().getValues();
  if (rows[0][0] !== 'Revision' || !Number.isSafeInteger(rows[0][1]) || rows[1].join('|') !== columns.join('|')) {
    throw new Error('Unexpected sheet layout');
  }
  const fleet = emptyFleet();
  for (const row of rows.slice(2)) {
    const record = JSON.parse(row[5]);
    if (!Array.isArray(fleet[row[0]]) || record.id !== row[1]) throw new Error('Unexpected row');
    fleet[row[0]].push(record);
  }
  return { revision: rows[0][1], fleet };
}

function cell(value) {
  return /^[\s]*[=+@-]/.test(value) ? `'${value}` : value;
}

function saveFleet(sheet, fleet, revision, actor) {
  const rows = [['Revision', revision, 'Updated by', cell(actor), 'Updated at', new Date().toISOString()], columns];
  for (const collection of Object.keys(fleet)) {
    for (const record of fleet[collection]) {
      const reference = record.tripNumber || record.reg || record.channel || record.name || record.category || record.vehicleName;
      const details = record.source ? `${record.source} → ${record.destination} • ${record.driverName || 'Draft'} • ${record.vehicleReg || 'Unassigned'}` :
        record.message || record.description || record.reason || record.license || record.name;
      rows.push([collection, record.id, cell(reference), cell(details), record.status || record.role || record.severity || '', JSON.stringify(record)]);
    }
  }
  const length = Math.max(sheet.getLastRow(), rows.length);
  if (length > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), length - sheet.getMaxRows());
  while (rows.length < length) rows.push(Array(columns.length).fill(''));
  sheet.getRange(1, 1, rows.length, columns.length).setValues(rows);
  SpreadsheetApp.flush();
}

function scopeFleet(fleet, member, actorId) {
  const view = { ...fleet };
  if (member.role !== 'Fleet Manager') {
    view.members = [];
    view.trips = fleet.trips.map(({qrIssue, share, ...trip}) => trip);
    view.drivers = fleet.drivers.map(({id, name, license, category, status, expiryDate, score, tripsCompleted}) => ({id, name, license, category, status, expiryDate, score, tripsCompleted}));
  }
  if (member.role === 'Driver') {
    view.trips = view.trips.filter(t=>t.driverId === member.driverId);
    view.notifications = fleet.notifications.filter(n=>n.channel === 'In-app' && view.trips.some(t=>t.id===n.tripId));
    for(const key of ['ledger','inspections','proofs','signals'])view[key]=fleet[key].filter(r=>view.trips.some(t=>t.id===r.tripId));
    view.ledger=view.ledger.filter(l=>['Claim','Advance','Return','Reimbursement'].includes(l.kind));
    view.trips=view.trips.map(({invoice,customer,freight,reminder,...t})=>t);
    for (const key of ['documents','loads','vehicles','drivers','maintenanceLogs','expenses','fuelLogs']) view[key] = [];
  }
  view.notifications = view.notifications.map(({readBy, ...n}) => ({...n, readAt: readBy?.includes(actorId) || false}));
  return view;
}

function permitted(member, action, data, fleet) {
  if (action === 'markRead') return true;
  if (member.role === 'Fleet Manager') return !['acceptTrip','rejectTrip','checkIn','deliverTrip'].includes(action);
  if (member.role === 'Driver') return ['inspect','claim','saveProof','signal','acceptTrip','rejectTrip','checkIn','deliverTrip'].includes(action) &&
    fleet.trips.some(t=>t.id===data.id && t.driverId===member.driverId);
  if (member.role === 'Safety Officer') return ['servicePlan','saveDocument','addMaintenanceLog','completeMaintenanceLog','toggleDriverSuspension'].includes(action);
  if (member.role === 'Financial Analyst') return ['setTerms','detention','claim','reviewEntry','cash','invoice','payment','reminder','addExpense','logFuelEntry','reviewFuel'].includes(action);
  return false;
}

function doPost(event) {
  const properties = PropertiesService.getScriptProperties().getProperties();
  const request = JSON.parse(event.postData.contents);
  if (!properties.SHEETS_SECRET || properties.SHEETS_SECRET.length < 32 || request.secret !== properties.SHEETS_SECRET) {
    return reply({ status: 403, error: 'Access denied.' });
  }
  const channels = {
    email: properties.ENABLE_EMAIL === 'true',
    whatsapp: Boolean(properties.ENABLE_WHATSAPP === 'true' && properties.TWILIO_ACCOUNT_SID &&
      properties.TWILIO_AUTH_TOKEN && properties.TWILIO_WHATSAPP_FROM)
  };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return reply({ status: 503, error: 'Fleet busy. Refresh and try again.' });
  try {
    const sheet = SpreadsheetApp.openById(properties.SHEET_ID).getSheetByName('TransitOPS');
    const { fleet, revision } = loadFleet(sheet);
    const { action, data, actor } = request;
    if(action==='track') {
      const target=fleet.trips.find(t=>t.share && typeof data?.key==='string' && t.share.key===data.key);
      return reply({shipment:publicTrip(target,new Date().toISOString())});
    }
    const member = request.manager === true ? { role: 'Fleet Manager' } : fleet.members.find(m=>m.email===actor.toLowerCase());
    const denied = () => reply({status:403,error:'This account does not have access to this operation.'});
    if (!member || !request.actorId) return denied();
    if (action === 'session') return reply({role:member.role});
    const view = () => scopeFleet(fleet, member, request.actorId);
    if (action === 'read') return reply({ fleet: view(), revision, channels });
    if (!permitted(member, action, data, fleet)) return denied();
    if (action === 'setRole' && data.email?.trim().toLowerCase() === actor.toLowerCase()) return denied();
    if (request.revision !== revision) return reply({ status: 409, error: 'Fleet changed. Refresh before trying again.' });
    const id = Utilities.getUuid();
    const before = fleet.notifications.length;
    let message;
    if (action === 'refreshDelivery') {
      const notification = fleet.notifications.find(item => item.id === data.id);
      if (!channels.whatsapp || !notification?.sid) return reply({ status: 400, error: 'No WhatsApp message to check.' });
      if (!checkDelivery(notification, properties)) return reply({ status: 503, error: 'Twilio status unavailable. Last known status retained.' });
      message = 'WhatsApp status refreshed.';
    } else {
      try {
        message = applyAction(fleet, action, data, id, new Date().toISOString(), channels, request.actorId, ['dispatch','share'].includes(action) ? Utilities.getUuid() : '');
      } catch (error) {
        return reply({ status: 400, error: error.message });
      }
    }
    saveFleet(sheet, fleet, revision + 1, actor);
    for (const notification of fleet.notifications.slice(0, fleet.notifications.length - before)) {
      if (notification.status !== 'pending') continue;
      const trip = fleet.trips.find(t=>t.id===notification.tripId);
      const driver = fleet.drivers.find(d=>d.id===trip.driverId);
      sendDispatch(notification, driver, properties);
      saveFleet(sheet, fleet, revision + 1, actor);
    }
    return reply({ fleet: view(), revision: revision + 1, message, channels });
  } catch {
    return reply({ status: 503, error: 'Could not confirm Sheets data. Refresh and check the Apps Script setup.' });
  } finally {
    lock.releaseLock();
  }
}
