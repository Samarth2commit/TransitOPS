import {useEffect,useState} from 'react';
import {publicTrip} from '../domain/operations';
import {readDemo} from '../domain/demo';
import {useFleet} from '../context/contexts';
import {Entry,Panel,Field} from '../components/WorkKit';
export function Share({trip:t}) {
  const {demo,run,showToast,signals=[]}=useFleet();
  const url=location.origin+'/tracking#'+(demo?'demo/':'')+t.share?.key;
  const [clock,tick]=useState(()=>Date.now());
  useEffect(()=>{const timer=setInterval(()=>tick(Date.now()),15000);return ()=>clearInterval(timer);},[]);
  const active=t.share && Date.parse(t.share.expires)>clock;
  return <div className="work-grid">
    <Panel title="Customer portal" sub={demo?'Demo links resolve only in this browser profile. Anyone with the live link can view its shipment.':'Send the expiring link only to the intended recipient.'}>
      {active&&<><p>Expires {new Date(t.share.expires).toLocaleString()}</p><div className="flex flex-wrap gap-2"><a className="primary" href={url} target="_blank" rel="noreferrer">Preview shipment</a>
        <button className="secondary" onClick={async()=>{try{await navigator.clipboard.writeText(url);showToast('Tracking link copied.');}catch{showToast('Use the preview address instead.','error');}}}>Copy link</button>
        <button className="danger" onClick={()=>run('revokeLink',{id:t.id})}>Revoke link</button></div></>}
      <Entry action="share" trip={t} button={active?'Replace link':'Create link'}><Field name="hours" label="Valid for hours" value={24} type="number" min="1" max="168"/></Entry>
      <p>Shared fields include route, milestones, expected arrival and delay status. Driver, receipt and billing details stay private.</p>
    </Panel>
    <Panel title="Destination geofence" sub="Enter the destination centre and expected arrival in local time. Each location update checks entry, exit, delays and long stops.">
      {t.zone&&<strong>Radius {t.zone.radius} km · ETA {new Date(t.eta).toLocaleString()}</strong>}
      {!t.deliveredAt&&<Entry action="setZone" trip={t} button="Save zone" build={d=>({...d,eta:new Date(d.eta).toISOString()})}>
        <Field type="number" name="lat" label="Latitude" value={t.zone?.lat}/><Field type="number" name="lon" label="Longitude" value={t.zone?.lon}/>
        <Field type="number" name="radius" label="Radius (km)" value={t.zone?.radius||1}/><Field name="eta" label="Expected arrival" type="datetime-local"/>
      </Entry>}
      {demo&&t.status==='In Transit'&&t.zone&&<div className="flex flex-wrap gap-2">{[0,.02].map(delta=><button key={delta} className="secondary" onClick={()=>run('signal',{id:t.id,lat:t.zone.lat+delta+t.zone.radius*delta,lon:t.zone.lon,simulated:true})}>{delta?'Simulate exit':'Simulate entry'}</button>)}</div>}
      {signals.filter(r=>r.tripId===t.id).slice(0,5).map(x=><div className="work-row" key={x.id}><span>{x.simulated?'Sample':'Device'} · {x.event} · {x.km} km</span><strong>{x.warning}</strong><a className="text-xs font-semibold text-teal-700 underline" href={`https://www.google.com/maps?q=${x.lat},${x.lon}`} target="_blank" rel="noreferrer">Map ↗</a><small>{new Date(x.time).toLocaleString()}</small></div>)}
    </Panel></div>;
}
export default function Tracking(){
  const [shipment,set]=useState(undefined);
  useEffect(()=>{
    let live=true;
    async function refresh(){
      const fragment=location.hash.slice(1);
      const local=fragment.startsWith('demo/');
      const key=local?fragment.slice(5):fragment;
      let result=null;
      try{
        if(key.length===36){
          if(import.meta.env.MODE==='review'||(local && (import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO==='true'))){
            result=publicTrip(readDemo().fleet.trips.find(t=>t.share?.key===key),new Date().toISOString());
          } else if(!local && import.meta.env.MODE!=='review'){
            const r=await fetch('/api/fleet/tracking',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key})});
            if(r.ok)result=(await r.json()).shipment;
          }
        }
      }catch{result=null;}
      if(live && location.hash.slice(1)===fragment)set(result);
    }
    refresh();const interval=setInterval(refresh,15000);window.addEventListener('hashchange',refresh);window.addEventListener('storage',refresh);
    return ()=>{live=false;clearInterval(interval);window.removeEventListener('hashchange',refresh);window.removeEventListener('storage',refresh);};
  },[]);
  const s=shipment;
  return <main className="min-h-dvh bg-slate-100 px-4 py-12"><section className="panel animate-card mx-auto max-w-xl overflow-hidden rounded-3xl shadow-xl"><div className="hero-banner p-7 text-white"><p className="glass-pill">TRANSITOPS · SHIPMENT STATUS</p><h1 className="mt-4 text-2xl font-extrabold tracking-tight">{s?s.number:s===undefined?'Checking shipment…':'Link unavailable or expired'}</h1></div>
    {s&&<div className="space-y-5 p-7"><h2 className="text-xl font-bold text-slate-950">{s.source} → {s.destination}</h2><span className="badge">{s.status}</span><div className="space-y-1.5"><progress className="w-full accent-teal-700" max="100" value={s.progress}/><p className="text-xs font-semibold text-slate-600">{s.progress}% · {s.lastGps?<>Live GPS · updated {new Date(s.lastGps.time).toLocaleTimeString()} · <a className="text-teal-700 underline" href={`https://www.google.com/maps?q=${s.lastGps.lat},${s.lastGps.lon}`} target="_blank" rel="noreferrer">View location ↗</a></>:'Simulated progress · GPS off'}</p></div>{s.eta&&!s.arrival&&<p className="text-sm text-slate-700">Expected {new Date(s.eta).toLocaleString()} · {s.delay}</p>}
      {s.history.map(h=><div className="work-row" key={h.status}><strong>{h.status}</strong><time className="text-xs text-slate-500">{new Date(h.time).toLocaleString()}</time></div>)}
      {s.arrival&&<button className="primary no-print" onClick={()=>window.print()}>Print delivery confirmation</button>}<p className="text-xs text-slate-500">Link expires {new Date(s.expires).toLocaleString()}</p></div>}
  </section></main>;
}
