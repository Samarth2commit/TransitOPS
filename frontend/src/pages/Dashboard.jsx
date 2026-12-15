import {reminders} from '../domain/insights';
import { ArrowRight, ArrowUpRight, Fuel, Plus, Route, ShieldAlert, Truck, Users, Wrench, CircleAlert, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth, useFleet } from '../context/contexts';
import { fleetDate } from '../domain/fleet';
import { recommend } from '../domain/dispatch';
import FleetMap from '../components/FleetMap';

export default function Dashboard() {
  const manager = (useAuth()?.role ?? 'Fleet Manager') === 'Fleet Manager';
  const fleet = useFleet();
  const { vehicles, drivers, trips, notifications, fuelLogs, maintenanceLogs, demo } = fleet;
  const today = fleetDate(new Date().toISOString());
  const available = vehicles.filter(v => v.status === 'Available');
  const ready = drivers.filter(d => d.status === 'Available' && d.expiryDate >= today);
  const active = trips.filter(t => t.status === 'In Transit');
  const assigned = trips.filter(t => ['Assigned','Driver Accepted'].includes(t.status));
  const notices=reminders(fleet,today);
  const issues = [
    ...drivers.filter(d => d.expiryDate < today && d.status !== 'Suspended').map(d=>[ShieldAlert,'Expired licence',d.name + ' · ' + d.expiryDate,'/drivers', true]),
    ...trips.filter(t => (t.status === 'Draft' && recommend(fleet,t).error) || (['Assigned','Driver Accepted'].includes(t.status) && drivers.find(d=>d.id===t.driverId)?.expiryDate < today)).map(t=>[CircleAlert,'Assignment blocked',t.tripNumber + ' · ' + t.cargoWeight.toLocaleString('en-IN') + ' kg','/trips?trip='+t.id,true]),
    ...notifications.filter(n=>['failed','unconfirmed','undelivered','quota exhausted'].includes(n.status)).map(n=>[Bell,n.channel + ' · ' + n.status,n.recipient,'/alerts',true]),
    ...fuelLogs.filter(f=>f.severity !== 'Normal' && !f.reviewedAt).map(f=>[Fuel,'Fuel anomaly',f.vehicleName+' · +'+f.deviation+'%','/fuel']),
    ...maintenanceLogs.filter(m=>m.status === 'In Progress').map(m=>[Wrench,'In maintenance',m.vehicleName+' · '+m.type,'/maintenance'])
  ];
  const cards = [
    ['Fleet size', vehicles.length, available.length + ' ready to assign', Truck, '/vehicles'],
    ['In transit', active.length, assigned.length + ' awaiting departure', Route, '/trips'],
    ['Ready drivers', ready.length, drivers.length + ' on the roster', Users, '/drivers'],
    ['In workshop', vehicles.filter(v=>v.status==='In Shop').length, 'Service records', Wrench, '/maintenance']
  ];
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="eyebrow">{demo ? 'Western India · Sample fleet' : 'Operations'} </p><h1 className="title">Fleet overview</h1></div>
      {manager && <div className="flex flex-wrap gap-2">{demo && <Link className="secondary" to="/driver">Driver view <ArrowUpRight size={16}/></Link>}<Link className="primary" to="/trips?new=1"><Plus size={16}/>New dispatch</Link></div>}
    </header>
    <section aria-label="Fleet totals" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {cards.map(([title,value,sub,Icon,path])=><Link key={title} to={path} className="panel p-4 hover:border-teal-500"><div className="flex items-center justify-between gap-1 text-sm font-semibold text-slate-600">{title}<Icon className="size-5 shrink-0 text-teal-700"/></div><p className="my-1 text-3xl font-bold tracking-tight text-slate-950">{value}</p><p className="text-xs text-slate-500">{sub}</p></Link>)}
    </section>
    <div className="grid items-start gap-5 md:grid-cols-[minmax(260px,0.85fr)_1.4fr] xl:grid-cols-[minmax(310px,0.8fr)_1.4fr]">
      <section className="panel flex h-full flex-col overflow-hidden"><h2 className="flex items-center justify-between border-b border-slate-100 px-5 py-4 font-bold">Needs attention<span className="rounded-full bg-rose-50 px-3 py-1 text-xs text-rose-800">{issues.length} open</span></h2>
        <div className="max-h-96 flex-1 divide-y divide-slate-100 overflow-y-auto">{issues.map(([Icon,title,detail,path,urgent],index)=><Link key={index} className="flex items-center gap-3 px-4 py-5 hover:bg-slate-50" to={path}><span className={'rounded-xl p-2.5 '+(urgent?'bg-rose-50 text-rose-700':'bg-amber-50 text-amber-800')}><Icon size={18}/></span><div className="min-w-0 flex-1"><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-xs text-slate-600">{detail}</p></div><ArrowUpRight size={16} className="text-slate-400"/></Link>)}{!issues.length && <p className="p-5 text-sm">No open issues.</p>}</div>
        <Link className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm font-semibold text-teal-700" to="/alerts">Message history <ArrowRight size={16}/></Link>
      </section>
      <FleetMap trips={active}/>
    </div>
    {manager&&<div className="panel flex flex-wrap items-center justify-between gap-3 p-4"><div><h2 className="font-bold">Operations</h2><p className="text-xs text-slate-600">Trip finances, delivery evidence and fleet planning</p></div><div className="flex flex-wrap gap-2"><Link className="secondary" to="/operations?tab=documents">Documents due · {notices.docs.length}</Link><Link className="secondary" to="/operations?tab=billing">Payment reminders · {notices.dues.length}</Link><Link className="primary" to="/operations">Ask fleet assistant</Link></div></div>}
    {manager && <section className="panel"><header className="flex justify-between px-5 py-4"><h2 className="font-bold">Recent trips</h2><Link className="text-sm font-semibold text-teal-700" to="/trips">View all →</Link></header>
      {!trips.length && <Link to="/trips" className="block p-5">Plan your first trip</Link>}
      {trips.slice(0,5).map(t=><Link key={t.id} to={'/trips?trip='+t.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3 text-sm hover:bg-slate-50"><span className="w-20 text-xs font-bold text-teal-700">{t.tripNumber}</span><strong className="min-w-48 flex-1">{t.source} → {t.destination}</strong><span className="text-xs text-slate-600">{t.driverName} {t.vehicleReg}</span><span className="badge">{t.status}</span></Link>)}
    </section>}
  </div>;
}
