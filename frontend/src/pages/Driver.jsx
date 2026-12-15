import {useState} from 'react';
import DriverTools,{Voice} from '../components/DriverTools';
import { languages } from '../domain/driverLanguages';
import { useSearchParams, Link } from 'react-router-dom';
import { MapPin, Truck, Navigation, ScanLine, CheckCircle2 } from 'lucide-react';
import { useFleet, useAuth } from '../context/contexts';
import { Timeline } from './Trips';

function Directions({ origin, destination, children }) {
  const params = new URLSearchParams({ api: '1', origin, destination, travelmode: 'driving' });
  return <a className="inline-flex items-center gap-1 text-xs font-bold text-teal-700" target="_blank" rel="noreferrer" href={'https://www.google.com/maps/dir/?'+params}><Navigation size={14}/>{children} ↗</a>;
}

export default function Driver() {
  const [locale,choose]=useState('en-IN');
  const { trips, run, demo, busy } = useFleet();
  const { role, currentUser } = useAuth();
  const [params, select] = useSearchParams();
  const jobs = trips.filter(t=>['Assigned','Driver Accepted','In Transit','Delivered'].includes(t.status));
  const trip = params.has('trip') ? trips.find(t=>t.id===params.get('trip') && t.driverId) : jobs.find(t=>t.status==='Driver Accepted') || jobs.find(t=>t.status==='Assigned') || jobs[0];
  const manager = role==='Fleet Manager';
  return <section className="mx-auto max-w-lg space-y-4">
    <header className="flex items-center justify-between gap-2"><div><p className="eyebrow">{demo?'Driver preview':'Driver workspace'}</p><h1 className="title">{languages[locale][1]}</h1></div>{manager && <Link className="secondary" to="/trips">Dispatch desk</Link>}</header>
    <label className="label">Language<select className="field" value={locale} onChange={e=>choose(e.target.value)}>{Object.entries(languages).map(([key,v])=><option key={key} value={key}>{v[0]}</option>)}</select></label>
    {demo && <label className="label">Preview assignment<select className="field" value={trip?.id || ''} onChange={e=>select({trip:e.target.value})}>
      {!trip && <option value="">Select a trip</option>}{[...new Set([trip,...jobs])].filter(Boolean).map(t=><option key={t.id} value={t.id}>{t.tripNumber} · {t.driverName} · {t.status}</option>)}
    </select></label>}
    {trip ? <Journey locale={locale} key={trip.id} trip={trip} disabled={busy} act={action=>{select({trip:trip.id});run(action,{ id:trip.id });}} manager={manager}/> : <p className="panel p-5">{currentUser?.awaitingRoster ? 'Your manager needs to link your account to the driver roster. Reload after they confirm.' : 'No current assignment. Refresh to check for changes.'}</p>}
  </section>;
}

function Journey({trip:t, disabled, act, manager,locale}) {
  const s=languages[locale];
  const query = '?trip='+t.id;
  return <article className="panel animate-card overflow-hidden">
    <div className="hero-banner p-5 text-white sm:p-6">
      <div className="flex items-center justify-between"><span className="glass-pill">{t.tripNumber} · {t.driverName}</span><span className="badge">{t.status}</span></div>
      <h2 className="mt-5 flex items-center gap-3 text-2xl font-extrabold tracking-tight"><span className="rounded-xl bg-teal-400/15 p-2 text-teal-300 ring-1 ring-teal-300/30"><Truck className="size-5"/></span><span className="font-mono">{t.vehicleReg}</span></h2>
      <p className="mt-1.5 text-sm text-slate-300">{t.vehicleName} · {t.cargoWeight} kg · {t.distance} km</p>
    </div>
    <div className="p-5">
      <ol className="space-y-4 border-l border-dashed border-slate-300 pl-5">
        {[[s[2],t.parking],[s[3],t.source],[s[4],t.destination]].map(([label,place])=><li key={label} className="relative"><MapPin size={18} className="absolute -left-[30px] bg-white text-teal-700"/><p className="label">{label}</p><strong>{place}</strong></li>)}
      </ol>
      <div className="mt-4 flex flex-wrap gap-4"><Directions origin={t.parking} destination={t.source}>{s[14]}</Directions><Directions origin={t.source} destination={t.destination}>{s[15]}</Directions></div>
      <p className="mt-1 text-xs text-slate-500">Directions open the selected route in Google Maps.</p>
      <div className="mt-5 grid gap-2 border-t border-slate-100 pt-4">
        {t.status==='Assigned' && <><button className="primary min-h-12" disabled={disabled} onClick={()=>act('acceptTrip')}>{s[5]}</button><button className="danger" disabled={disabled} onClick={()=>{if(confirm('Reject this assignment and release the truck?')) act('rejectTrip');}}>{s[6]}</button></>}
        {t.status==='Driver Accepted' && <><p className="text-sm">Truck reserved. Scan its QR at departure.</p><Link className="primary min-h-12" to={'/scanner'+query}><ScanLine size={18}/>{s[7]}</Link></>}
        {t.status==='In Transit' && <><p className="flex items-center gap-2 text-sm font-semibold text-teal-800"><CheckCircle2 size={16}/>Vehicle QR verified · In transit</p>{manager && <Link to="/" className="secondary">Track on fleet map</Link>}<button className="primary min-h-12" disabled={disabled} onClick={()=>{if(confirm('Confirm delivery at '+t.destination+'?'))act('deliverTrip');}}>{s[8]}</button></>}
        {t.status==='Delivered' && <><p className="text-sm">Delivery confirmed. The manager can now close the trip.</p>{manager && <Link className="primary" to={'/trips'+query}>Return to manager</Link>}</>}
        {t.status==='Rejected' && <p className="text-sm">Assignment declined. The vehicle and driver are free.</p>}
      </div>
      <DriverTools trip={t} locale={locale}/>
      <Voice locale={locale} t={t} act={act}/>
      <Timeline trip={t}/>
    </div>
  </article>;
}
