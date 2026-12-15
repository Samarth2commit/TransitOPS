import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Sparkles, X, QrCode } from 'lucide-react';
import { useFleet } from '../context/contexts';

const initial = { source: 'Pune Logistics Depot', destination: 'Nashik Industrial Zone', distance: '210', cargoWeight: '450', parking: '' };
const fields = [['source','Pickup'], ['destination','Destination'], ['cargoWeight','Cargo weight (kg)', 'number'], ['distance','Distance (km)', 'number'], ['parking','Parking location (optional)']];

function Planner({ draft, close }) {
  const { run, getSmartDispatchRecommendation, busy } = useFleet();
  const [form, set] = useState(draft);
  const [pair, choose] = useState(0);
  const result = getSmartDispatchRecommendation(form);
  const match = result.candidates?.[pair];
  async function submit(e) {
    e.preventDefault();
    const assign = e.nativeEvent.submitter?.value === 'assign';
    if (assign && !match) return;
    if (await run(assign ? 'dispatch' : 'saveDraft', { ...form, vehicleId: match?.vehicle.id, driverId: match?.driver.id })) close();
  }
  return <form className="panel animate-modal space-y-5 border-teal-200/80 p-5 sm:p-6" onSubmit={submit}>
    <header className="flex items-center justify-between border-b border-slate-100 pb-3"><h2 className="flex items-center gap-2 text-base font-extrabold text-slate-950"><span className="rounded-lg bg-teal-50 p-1.5 text-teal-700"><Sparkles size={18}/></span>Smart dispatch · {form.tripNumber || 'New trip'}</h2><button type="button" className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close planner" onClick={close}><X size={20}/></button></header>
    <div className="grid gap-5 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-3">{fields.map(([key,label,type])=><label key={key} className={'label '+(!type?'col-span-2':'')}>{label}
        <input className="field" placeholder={key==='parking'?'Use vehicle bay or pickup address':''} required={key!=='parking'} type={type || 'text'} min={type ? .01 : undefined} step="any" value={form[key] ?? ''} onChange={e=>{set({...form,[key]:e.target.value});choose(0);}}/></label>)}</div>
      <div className="min-w-0 rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/90 to-emerald-50/40 p-4">
        <h3 className="eyebrow">{pair === 0 ? 'Best available match' : 'Selected match'}</h3>
        {match ? <><label className="label">Truck and driver<select className="field" value={pair} onChange={e=>choose(+e.target.value)}>{result.candidates.map((c,i)=><option key={i} value={i}>{c.score}/100 · {c.vehicle.reg} · {c.driver.name}</option>)}</select></label>
          <p className="mt-4 font-bold text-slate-950">{match.vehicle.name} · {match.estFuel} L · ₹{match.estCost.toLocaleString('en-IN')}</p>
          <ul className="mt-3 space-y-1.5 text-sm text-teal-950">{match.reasons.map(r=><li key={r}>{r}</li>)}</ul>
          <p className="mt-3 text-xs text-teal-800">Ranked by payload fit, fuel rate, safety and cost. Acceptance reserves the truck.</p></> : <p role="alert" className="text-sm font-medium text-rose-800">{result.error} You can save a draft and return later.</p>}
      </div>
    </div>
    <footer className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button className="secondary" disabled={busy} value="draft">Save draft</button><button className="primary" value="assign" disabled={busy || !match}>Assign trip</button></footer>
  </form>;
}

export function Timeline({ trip }) {
  return <details className="mt-4 text-xs text-slate-600"><summary className="cursor-pointer font-semibold">Trip history · {trip.history?.length || 0} events</summary>
    {trip.history?.map(({status,time})=><div key={status} className="mt-2 flex justify-between gap-3"><strong>{status}</strong><time>{new Date(time).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</time></div>)}
  </details>;
}

export function ReturnForm({ trip }) {
  const { completeTrip, busy } = useFleet();
  return <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={e=>{
    e.preventDefault(); const form = new FormData(e.currentTarget);
    completeTrip(trip.id, form.get('end'), form.get('fuel'), form.get('location'));
  }}><label className="label">Return odometer (km)<input name="end" type="number" min={trip.startOdometer} step="any" className="field" defaultValue={trip.startOdometer + trip.distance} required/></label>
    <label className="label">Fuel used (L, optional)<input name="fuel" type="number" min="0" step="any" className="field"/></label>
    <label className="label">Return gate (optional)<input name="location" className="field"/></label><button className="primary self-end" disabled={busy}>Complete trip</button>
  </form>;
}

export default function Trips() {
  const { trips, cancelTrip, demo } = useFleet();
  const [params, setParams] = useSearchParams();
  const id = params.get('trip');
  const [filter, setFilter] = useState('All');
  const focused = trips.find(t=>t.id===id);
  const draft = params.has('new') ? initial : focused?.status === 'Draft' ? focused : null;
  const visible = trips.filter(t=>id ? t.id===id : filter==='All' || filter===t.status);
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><div><p className="eyebrow">Dispatch desk</p><h1 className="title">Trips & dispatch</h1></div>
      <button className="primary" onClick={()=>setParams({new:'1'})}><Plus size={16}/>New dispatch</button></header>
    {draft && <Planner key={draft.id || 'new'} draft={draft} close={()=>{setParams({});setFilter('All');window.scrollTo(0,0);}}/>}
    <div className="flex flex-wrap gap-2">{['All','Draft','Assigned','Driver Accepted','In Transit','Delivered','Completed','Rejected','Cancelled'].map(s=><button className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-all hover:border-teal-300 hover:bg-teal-50/40 aria-pressed:border-[#0b192c] aria-pressed:bg-[#0b192c] aria-pressed:text-white aria-pressed:shadow-xs" key={s} aria-pressed={!id && filter===s} onClick={()=>{setFilter(s);setParams({});}}>{s} · {s==='All'?trips.length:trips.filter(t=>t.status===s).length}</button>)}</div>
    {!visible.length && <p className="panel p-6 text-sm text-slate-500">No trips in this view.</p>}
    {visible.map((t,idx)=><article className={`panel-interactive animate-card stagger-${Math.min(idx+1,6)} p-5`} key={t.id}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><div className="flex items-center gap-3"><strong className="font-mono text-xs text-teal-700">{t.tripNumber}</strong><span className="badge">{t.status}</span></div><h2 className="mt-2 font-bold text-slate-950">{t.source} → {t.destination}</h2>
          <p className="mt-1 text-sm text-slate-600">{t.cargoWeight.toLocaleString('en-IN')} kg · {t.distance} km {t.driverId && ' · '+t.driverName+' · '+t.vehicleReg}</p></div>
        <div className="flex flex-wrap gap-2">
          {t.driverId&&<Link className="secondary" to={'/operations?tab=accounts&trip='+t.id}>Trip accounts</Link>}
          {t.status==='Draft' && !draft && <button className="primary" onClick={()=>{setParams({trip:t.id});window.scrollTo(0,0);}}>Edit draft</button>}
          {['Assigned','Driver Accepted','In Transit'].includes(t.status) && <>
            {t.status!=='In Transit' && <Link className="secondary" to={'/scanner?trip='+t.id}><QrCode size={16}/>Vehicle QR</Link>}
            {demo && <Link className="primary" to={'/driver?trip='+t.id}>Driver view</Link>}
          </>}
          {['Draft','Assigned','Driver Accepted'].includes(t.status) && <button className="danger" onClick={()=>{if(confirm('Cancel '+t.tripNumber+'?')) cancelTrip(t.id);}}>Cancel</button>}
          {['Rejected','Cancelled'].includes(t.status) && <Retry trip={t}/>}
        </div>
      </div>
      {t.status==='Delivered' && <ReturnForm trip={t}/>}
      <Timeline trip={t}/>
    </article>)}
  </div>;
}

function Retry({ trip }) {
  const { run } = useFleet();
  return <button className="secondary" onClick={()=>run('saveDraft', { ...trip, id:undefined })}>Copy to new draft</button>;
}
