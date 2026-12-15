import {account,daysLeft} from './operations.js';
import {fleetDate} from './fleet.js';
export const rupees=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:2});
export function parseSlip(raw) {
  const source=raw.replace(/,/g,'');
  // Explicit totals and quantities take precedence over the per-litre price.
  const amount=source.match(/\b(?:amount|total)\b[^\d\n]*(\d+(?:\.\d+)?)/i)?.[1]
    || source.match(/^(?:[ \t]*)(?:rs\.?|inr|₹)[^\d\n]*(\d+(?:\.\d+)?)/im)?.[1];
  const liters=source.match(/\b(?:volume|qty|quantity)\b[^\d\n]*(\d+(?:\.\d+)?)/i)?.[1]
    || source.match(/(\d+(?:\.\d+)?)\s*(?:ltrs?|litres?|liters?|L)\b/i)?.[1]
    || source.match(/\b(?:litres|liters|diesel)\b[ \t:=-]*(\d+(?:\.\d+)?)/i)?.[1];
  const reference=source.match(/(?:receipt|invoice|bill|txn)(?:\s*(?:no|number))?[\s#.:-]*([a-z0-9-]+)/i)?.[1];
  return {amount:amount||'',liters:liters||'',reference:reference||'',note:raw.trim().split('\n')[0].slice(0,100)};
}
export function health(f,v) {
  const flags=f.fuelLogs.filter(x=>x.vehicleId===v.id&&!x.reviewedAt&&x.severity!=='Normal').length;
  const faults=f.inspections?.find(x=>x.vehicleId===v.id)?.faults||[];
  const service=f.maintenanceLogs.filter(m=>m.vehicleId===v.id&&m.status==='Completed').length;
  const km=v.plan?v.plan.nextKm-v.odometer:null;
  const risk=(km===null?0:km<=0?35:km<=500?15:0)+Math.min(20,flags*10)+Math.min(10,service*2)+(faults.length?40:0)+(v.status==='In Shop'?45:0);
  return {score:Math.max(0,100-risk),km,flags,service,faults,decision:v.status==='In Shop'?'In workshop':faults.length?'Inspection issue':km===null?'Set service interval':km<=0?'Service due':km<=500?'Book service soon':flags?'Review fuel':'On schedule'};
}
export function scorecard(f,d,month) {
  const trips=f.trips.filter(t=>t.driverId===d.id&&(!month||(t.assignedAt && fleetDate(t.assignedAt).startsWith(month))));
  const done=trips.filter(t=>t.status==='Completed');
  const rated=done.filter(t=>t.eta);
  const onTime=rated.filter(t=>Date.parse(t.deliveredAt)<=Date.parse(t.eta)).length;
  const inspections=trips.filter(t=>t.inspection).length;
  const accepted=trips.filter(t=>t.history.some(h=>h.status==='Driver Accepted')).length;
  const rejected=trips.filter(t=>t.status==='Rejected').length;
  const rewards=done.filter(t=>t.reward).map(t=>t.reward);
  const logs=f.fuelLogs.filter(l=>done.some(t=>l.tripId===t.id));
  const distance=logs.reduce((n,l)=>n+l.distance,0);
  const fuel=distance?Math.round(logs.reduce((n,l)=>n+l.liters,0)*1000/distance)/10:null;
  return {done,accepted,rejected,inspections,onTime,rated:rated.length,rewards,fuel};
}
export function reminders(f,today) {
  const docs=(f.documents||[]).map(d=>({...d,days:daysLeft(d.expiry,today)})).filter(d=>d.days<=30);
  const dues=f.trips.filter(t=>t.invoice&&(t.reminder<=today||t.invoice.due<=today)&&account(f,t).due>0);
  return {docs,dues};
}
export function answer(f,q,today) {
  const hi=/[\u0900-\u097f]|hindi/i.test(q);
  const rows=f.trips.filter(t=>t.status==='Completed').map(t=>({t,a:account(f,t)}));
  const due=f.trips.filter(t=>t.invoice&&account(f,t).due>0);
  const active=f.trips.filter(t=>['Assigned','Driver Accepted','In Transit'].includes(t.status));
  const truck=f.vehicles.map(v=>({reg:v.reg,n:rows.filter(r=>r.t.vehicleId===v.id).reduce((sum,r)=>sum+r.a.total,0)-f.expenses.filter(e=>e.vehicleId===v.id).reduce((sum,e)=>sum+e.amount,0)})).filter(x=>rows.some(r=>r.t.vehicleReg===x.reg)).sort((a,b)=>b.n-a.n);
  const message=(en,h)=>hi?h:en;
  const num=q.match(/\b\d{3,}\b/)?.[0];
  if(num){const t=f.trips.find(t=>t.tripNumber==='TRIP-'+num);return t?[t.tripNumber,t.source+' → '+t.destination,t.status,t.driverName||'Unassigned',message('Booked costs ','खर्च ')+rupees(account(f,t).cost)]:['Trip unavailable.'];}
  if(/fuel|diesel|ईंधन|डीजल/i.test(q))return [message('Recorded fuel exceptions','ईंधन की जाँच'),...f.fuelLogs.filter(l=>l.severity!=='Normal').map(l=>l.vehicleName+' · '+l.deviation+'% · '+l.liters+' L / '+l.expectedFuel+' L'),message('Review route, load and receipts before assigning a cause.','मार्ग, भार और रसीद जाँचें।')];
  if(/profit|earned|money|margin|कमाई|लाभ/i.test(q))return [message('Completed freight less recorded vehicle costs · all time','पूरे भाड़े से खर्च घटाकर'),...truck.map(x=>x.reg+' · '+rupees(x.n)),...(!truck.length?[message('No completed loads','कोई यात्रा पूरी नहीं हुई')]:[])];
  if(/pending|delivery|active|driver|बाकी|चालक/i.test(q))return [message('Awaiting delivery','डिलीवरी बाकी')+' · '+active.length,...active.map(t=>t.tripNumber+' · '+t.driverName+' → '+t.destination)];
  if(/invoice|due|payment|बकाया/i.test(q))return [message('Outstanding invoices','बकाया बिल')+' · '+due.length,...due.map(t=>t.invoice.number+' · '+rupees(account(f,t).due))];
  if(/service|repair|health|maintenance|replace|मरम्मत/i.test(q))return [message('Service watch · schedule and inspection rules','सेवा जाँच'),...f.vehicles.map(v=>v.reg+' · '+health(f,v).decision)];
  if(/summary|overview|सारांश|yesterday|कल/i.test(q)){
    const date=/yesterday|कल/i.test(q)?new Date(Date.parse(today)-86400000).toISOString().slice(0,10):today;
    const done=rows.filter(({t})=>fleetDate(t.completedAt)===date);
    return [date+' · IST',message('Completed trips','पूरी यात्राएँ')+' · '+done.length,message('Freight','भाड़ा')+' · '+rupees(done.reduce((n,x)=>n+x.a.total,0)),message('Expenses','खर्च')+' · '+rupees(f.expenses.filter(e=>e.date===date).reduce((n,e)=>n+e.amount,0))];
  }
  return [message('Try a trip number, pending deliveries, fuel, profit, service, invoices or a daily summary.','यात्रा संख्या, ईंधन, बकाया या सारांश पूछें।')];
}
