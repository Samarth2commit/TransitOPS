// Shared by the browser and the generated Apps Script worker. Monetary amounts are INR.
export function requireValue(ok, message) { if(!ok) throw new Error(message); }
function label(s, max=120) {
  requireValue(typeof s==='string' && s.trim() && s.trim().length<=max, 'Enter a valid value up to '+max+' characters.');
  return s.trim();
}
function numeric(s,min=0,max=100000000) {
  const n=Number(s);
  requireValue((typeof s==='string'||typeof s==='number') && String(s).trim() && Number.isFinite(n) && n>=min && n<=max,'Enter a valid number between '+min+' and '+max+'.');
  return n;
}
export function roundMoney(n) { return Math.round((n+Number.EPSILON)*100)/100; }
function money(n) { return roundMoney(numeric(n,0.01)); }
function calendar(s) {
  requireValue(typeof s==='string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s),'Enter a valid date.'); return s;
}
function photograph(s) {
  if(!s) return '';
  requireValue(typeof s==='string' && s.length<33000 && /^data:image[/](?:jpeg|png);base64,[a-zA-Z0-9+/=]+$/.test(s),'Use a smaller JPEG or PNG.');return s;
}
export function daysLeft(date,today) {return Math.round((Date.parse(date)-Date.parse(today))/86400000);}
export function canAssign(fleet,asset,today) {
  return !(fleet.documents||[]).some(d=>d.asset===asset && d.block && d.expiry<today);
}
export function chargeFor(arrival,departure,free,rate) {
  const hours=(Date.parse(departure)-Date.parse(arrival))/3600000;
  requireValue(hours>0 && hours<=720,'Departure must follow arrival within 30 days.');
  return roundMoney(Math.max(0,hours-numeric(free,0,720))*numeric(rate,0,100000));
}
export function account(fleet,t) {
  const rows=(fleet.ledger||[]).filter(r=>r.tripId===t.id);
  const sum=k=>roundMoney(rows.filter(r=>r.kind===k && r.status==='Approved').reduce((n,r)=>n+r.amount,0));
  const costs=(fleet.expenses||[]).filter(r=>r.tripId===t.id);
  const cost=roundMoney(costs.reduce((n,r)=>n+r.amount,0));
  const waiting=sum('Waiting');
  const freight=t.invoice?.freight ?? t.freight ?? (fleet.demo ? 28000 : 0);
  const total=t.invoice?.total ?? roundMoney(freight+waiting);
  const paid=sum('Payment');
  const balance=roundMoney(sum('Advance')-rows.filter(l=>l.kind==='Claim'&&l.driverPaid&&l.status==='Approved').reduce((n,l)=>n+l.amount,0)-sum('Return')+sum('Reimbursement'));
  return {rows,costs,cost,waiting,freight,total,paid,due:roundMoney(total-paid),balance,profit:roundMoney(total-cost),margin:total?Math.round((total-cost)*1000/total)/10:null};
}
export function publicTrip(t,now) {
  if(!t?.share || Date.parse(t.share.expires)<=Date.parse(now)) return null;
  return {number:t.tripNumber,source:t.source,destination:t.destination,status:t.status,expires:t.share.expires,
    history:t.history.map(h=>({status:h.status,time:h.time})),eta:t.eta||'',arrival:t.deliveredAt||'',delay:t.lastSignal?.warning||'',
    ...(t.lastSignal&&!t.lastSignal.simulated?{lastGps:{lat:t.lastSignal.lat,lon:t.lastSignal.lon,time:t.lastSignal.time}}:{}),
    progress:t.deliveredAt?100:t.dispatchedAt?Math.max(0,Math.min(98,Math.floor((Date.parse(now)-Date.parse(t.dispatchedAt))/3600000*4600/t.distance))):0};
}
export function tripSignal(t,point,now) {
  const lat=numeric(point.lat,-90,90),lon=numeric(point.lon,-180,180);
  const r=Math.PI/180;
  const dx=(lon-t.zone.lon)*111.32*Math.cos(r*t.zone.lat),dy=(lat-t.zone.lat)*111.32;
  const km=Math.hypot(dx,dy);
  const inside=km<=t.zone.radius;
  const prev=t.lastSignal;
  const still=prev && Math.hypot((prev.lat-lat)*111.32,(prev.lon-lon)*111.32*Math.cos(lat*r))<0.1;
  const stoppedSince=still?prev.stoppedSince:now;
  const late=Date.parse(now)>Date.parse(t.eta) && !inside;
  const away=prev && km>prev.km+5;
  const warning=late?'Past expected arrival':!inside && Date.parse(now)-Date.parse(stoppedSince)>1800000?'Stopped over 30 minutes':away?'Moving away from destination':'';
  return {lat,lon,km:roundMoney(km),time:now,inside,stoppedSince,warning,simulated:!!point.simulated,
    event:inside?(prev?.inside?'Inside zone':'Entered destination'):prev?.inside?'Left destination':'Outside zone'};
}
export function matches(fleet,trip) {
  const truck=fleet.vehicles.find(v=>v.id===trip.vehicleId);
  if(!truck || ['Cancelled','Rejected'].includes(trip.status))return [];
  const city=s=>s.trim().toLowerCase().split(/[ ,•]/)[0];
  return (fleet.loads||[]).filter(l=>!l.used && city(l.source)===city(trip.destination) && city(l.destination)===city(trip.source) && l.weight<=truck.capacity)
    .sort((a,b)=>(b.rate-b.cost)-(a.rate-a.cost));
}
export function extendFleet(fleet) {
  for(const key of ['ledger','documents','inspections','proofs','loads','signals']) if(!fleet[key]) fleet[key] = [];
  return fleet;
}
export function operate(fleet,action,d,id,now,today,issue,recordCost,recordFuel) {
  const t=fleet.trips.find(x=>x.id===d.id);
  const v=fleet.vehicles.find(x=>x.id===d.asset);
  const notifyOps=(message,tripId)=>fleet.notifications.unshift({id:'ops-'+id,channel:'In-app',time:now,status:'recorded',recipient:'Fleet team',event:action,message,tripId});
  if(action==='saveDocument') {
    requireValue(v||fleet.drivers.some(x=>x.id===d.asset),'Choose a fleet record.');
    const name=label(d.name,55),expiry=calendar(d.expiry);
    const old=fleet.documents.find(x=>x.name.toLowerCase()===name.toLowerCase() && x.asset===d.asset);
    const doc={id:old?.id||id,asset:d.asset,name,expiry,reference:label(d.reference),block:d.block===true,image:photograph(d.image),time:now};
    if(old)Object.assign(old,doc);else fleet.documents.unshift(doc);
    if(daysLeft(expiry,today)<=30)notifyOps(name+' · '+doc.reference+' expires '+expiry);
    return 'Document saved.';
  }
  if(action==='servicePlan') {
    requireValue(v,'Vehicle missing.');const nextKm=numeric(d.nextKm,1),interval=numeric(d.interval,100);
    v.plan={nextKm,interval};return 'Service schedule saved.';
  }
  if(action==='addLoad') {
    const load={id,source:label(d.source),destination:label(d.destination),weight:numeric(d.weight,0.01),distance:numeric(d.distance,1),rate:money(d.rate),cost:roundMoney(numeric(d.cost)),customer:label(d.customer)};
    fleet.loads.unshift(load);return 'Return order saved.';
  }
  requireValue(t && t.vehicleId,'Choose an assigned trip.');
  const paired=['Assigned','Driver Accepted','In Transit','Delivered','Completed'].includes(t.status);
  const delivered=['Delivered','Completed'].includes(t.status);
  const a=account(fleet,t);
  const row=(kind,value,extra={})=>fleet.ledger.unshift({id,kind,amount:value,tripId:t.id,time:now,status:'Approved',...extra});
  if(action==='bookReturn') {
    const l=matches(fleet,t).find(x=>x.id===d.loadId);
    requireValue(l,'Order used or incompatible with this route.');
    const draft={id,tripNumber:'TRIP-'+(101+fleet.trips.length),source:l.source,destination:l.destination,distance:l.distance,cargoWeight:l.weight,customer:l.customer,freight:l.rate,returnOf:t.id,createdAt:now,status:'Draft',history:[{time:now,status:'Draft'}]};
    fleet.trips.unshift(draft);l.used=id;return draft.tripNumber+' saved. Assign after release.';
  }
  if(action==='inspect') {
    requireValue(['Assigned','Driver Accepted'].includes(t.status),'Inspections must precede departure.');
    const checks=['tyres','lights','body','brakes'];
    requireValue(checks.every(k=>['Pass','Issue'].includes(d[k])),'Complete all four checks.');
    const faults=checks.filter(k=>d[k]==='Issue');
    const note=faults.length?label(d.note,300):'';
    fleet.inspections.unshift({id,tripId:t.id,vehicleId:t.vehicleId,driverId:t.driverId,time:now,faults,note});
    t.inspection=faults.length?'Issue':'Pass';
    if(faults.length)notifyOps(t.vehicleReg+' · '+faults.join(', ')+' · '+note,t.id);
    return faults.length?'Departure on hold. Inspect again after repair.':'Inspection passed.';
  }
  if(action==='setZone') {
    requireValue(paired&&!delivered,'Choose an active trip.');
    const zone={lat:numeric(d.lat,-90,90),lon:numeric(d.lon,-180,180),radius:numeric(d.radius,0.05,100)};
    requireValue(Number.isFinite(Date.parse(d.eta)),'Set an expected arrival.');
    t.eta=new Date(d.eta).toISOString();t.zone=zone;delete t.lastSignal;return 'Destination zone saved.';
  }
  if(action==='signal') {
    requireValue(t.zone && t.status==='In Transit','Set a zone on an active journey first.');
    const hit=tripSignal(t,d,now);
    fleet.signals.unshift({...hit,id,tripId:t.id});
    if(hit.inside!==!!t.lastSignal?.inside || (hit.warning && hit.warning!==t.lastSignal?.warning))notifyOps(t.tripNumber+' · '+(hit.simulated?'Simulation · ':'')+hit.event+' '+hit.warning,t.id);
    t.lastSignal=hit;return hit.event;
  }
  if(action==='share') {
    requireValue(paired && issue,'A valid share key is required.');
    t.share={key:issue,expires:new Date(Date.parse(now)+numeric(d.hours,1,168)*3600000).toISOString()};return 'Tracking link created.';
  }
  if(action==='revokeLink') {delete t.share;return 'Link revoked.';}
  if(action==='saveProof') {
    requireValue(['In Transit','Delivered'].includes(t.status) && !fleet.proofs.some(p=>p.tripId===t.id),'Proof already recorded or trip unavailable.');
    const image=photograph(d.image),sign=photograph(d.sign);
    requireValue(image||sign,'Add a photo or signature first.');
    const proof={id,tripId:t.id,name:label(d.name,75),note:d.note?label(d.note,250):'',place:label(d.place),image,sign,time:now};
    requireValue(JSON.stringify(proof).length<46000,'Combined evidence too large. Choose a smaller image.');
    fleet.proofs.unshift(proof);t.proofAt=now;notifyOps(t.tripNumber+' · Delivery evidence recorded',t.id);return 'Receipt saved. Confirm delivery separately.';
  }
  if(action==='setTerms') {
    requireValue(paired && !t.invoice,'Cannot edit an issued invoice or cancelled load.');
    const customer=label(d.customer),freight=money(d.freight);
    Object.assign(t,{customer,freight,requireProof:!!d.requireProof});return 'Freight terms saved.';
  }
  if(action==='detention') {
    requireValue(!t.invoice && t.dispatchedAt && !a.rows.some(x=>x.kind==='Waiting'&&x.status!=='Rejected'),'Check journey, invoice or existing charge.');
    const arrival=new Date(d.arrival).toISOString(),departure=new Date(d.departure).toISOString();
    const value=chargeFor(arrival,departure,d.free,d.rate);
    requireValue(value>0,'Waiting is within the free allowance.');
    row('Waiting',value,{arrival,departure,free:Number(d.free),rate:Number(d.rate),note:label(d.note),status:'Pending'});return 'Waiting charge awaiting approval.';
  }
  if(action==='cash') {
    const value=money(d.amount);
    requireValue(['Advance','Return','Reimbursement'].includes(d.kind),'Choose an entry type.');
    if(d.kind==='Advance')requireValue(paired,'Assignment closed.');
    if(d.kind==='Return')requireValue(value<=a.balance,'Return exceeds advance balance.');
    if(d.kind==='Reimbursement')requireValue(value<=-a.balance,'Reimbursement exceeds amount owed.');
    row(d.kind,value,{note:label(d.note)});return 'Driver balance updated.';
  }
  if(action==='claim') {
    requireValue(paired,'Trip closed.');
    const reference=label(d.reference).toUpperCase();
    requireValue(!fleet.ledger.some(l=>l.reference===reference && l.status!=='Rejected'),'Receipt reference already in use.');
    const category=label(d.category,40);
    const extra={category,note:label(d.note),reference,image:photograph(d.image),status:'Pending',driverPaid:d.driverPaid!==false};
    if(category==='Fuel')Object.assign(extra,{liters:numeric(d.liters,0.01,5000),distance:numeric(d.distance,1,50000)});
    row('Claim',money(d.amount),extra);notifyOps(t.tripNumber+' · '+category+' awaiting review',t.id);return 'Receipt submitted for review.';
  }
  if(action==='reviewEntry') {
    const entry=a.rows.find(l=>l.id===d.entry && l.status==='Pending');
    requireValue(entry && typeof d.accept==='boolean','Choose a pending item.');
    if(d.accept && entry.kind==='Waiting')requireValue(!t.invoice,'Invoice locked.');
    if(d.accept && entry.kind==='Claim') {
      const data={...entry,vehicleId:t.vehicleId,description:entry.note,cost:entry.amount};
      if(entry.category==='Fuel')recordFuel(fleet,data,id,now);else recordCost(fleet,data,id,today);
      Object.assign(fleet.expenses[0],{tripId:t.id,receipt:entry.reference});
      if(entry.category==='Fuel')Object.assign(fleet.fuelLogs[0],{tripId:t.id,receipt:entry.reference});
    }
    entry.status=d.accept?'Approved':'Rejected';entry.reviewedAt=now;
    return 'Review saved.';
  }
  if(action==='invoice') {
    requireValue(delivered && !t.invoice && t.customer && t.freight && t.proofAt,'Save freight terms and delivery evidence before issuing one invoice.');
    requireValue(!a.rows.some(l=>l.kind==='Waiting' && l.status==='Pending'),'Review waiting charges first.');
    const due=calendar(d.due);requireValue(due>=today,'Due date cannot precede issue date.');
    t.invoice={number:'INV-'+t.tripNumber,issued:today,due,customer:t.customer,freight:a.freight,waiting:a.waiting,total:a.total};
    return 'Invoice issued.';
  }
  if(action==='payment') {
    const value=money(d.amount),note=label(d.note);
    requireValue(t.invoice && value<=a.due,'Payment exceeds outstanding balance or no invoice.');
    requireValue(!a.rows.some(l=>l.kind==='Payment' && l.note.toLowerCase()===note.toLowerCase()),'Payment reference already recorded.');
    row('Payment',value,{note});return 'Payment recorded.';
  }
  if(action==='reminder') {
    requireValue(t.invoice && a.due>0,'No open invoice.');
    t.reminder=calendar(d.date);return 'In-app reminder scheduled.';
  }
  if(action==='reward') {
    requireValue(delivered && !t.reward,'Choose a delivered trip without a recognition note.');
    t.reward=label(d.note);notifyOps(t.tripNumber+' · Recognition for '+t.driverName+' · '+t.reward,t.id);return 'Recognition saved.';
  }
  throw new Error('Unknown fleet action.');
}
