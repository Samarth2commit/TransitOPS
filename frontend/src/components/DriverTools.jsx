import {useState,useEffect,useRef} from 'react';
import {Claim,LedgerRows,Proof,Entry,Field} from './WorkKit';
import {useFleet} from '../context/contexts';
import {account} from '../domain/operations';
import {rupees} from '../domain/insights';
import { languages } from '../domain/driverLanguages';

export function Voice({locale,t,act}) {
  const {showToast}=useFleet();const [heard,set]=useState('');const s=languages[locale];
  function read(){
    const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith(locale.slice(0,2)));
    if(!voice)return showToast('No installed local voice for this language.','error');
    const msg=new SpeechSynthesisUtterance([s[2],t.parking,s[3],t.source,s[4],t.destination].join('. '));msg.voice=voice;msg.lang=locale;
    window.speechSynthesis.cancel();window.speechSynthesis.speak(msg);
  }
  async function listen(){
    const ASR=window.SpeechRecognition||window.webkitSpeechRecognition;
    try{
      if(!ASR?.available || await ASR.available({langs:[locale],processLocally:true})!=='available')throw Error();
      const voice=new ASR();if(!('processLocally' in voice))throw Error();voice.processLocally=true;voice.lang=locale;
      voice.onresult=e=>set(e.results[0][0].transcript);voice.onerror=()=>showToast('Speech could not be recognised.','error');voice.start();
    }catch{showToast('Offline speech recognition unavailable. Use the buttons below.','error');}
  }
  const matched=heard.trim() && (heard.includes(s[5])||/accept trip/i.test(heard))&&t.status==='Assigned'?'acceptTrip':(heard.includes(s[8])||/delivered|confirm delivery|डिलीवर/i.test(heard))&&t.status==='In Transit'?'deliverTrip':'';
  return <details className="py-2 text-xs"><summary className="cursor-pointer font-semibold">Voice · {s[12]} / {s[13]}</summary><p className="my-2">Use while parked. Local device voices only. Say the acceptance or delivery button text and review before saving.</p><div className="flex flex-wrap gap-2"><button className="secondary" onClick={read}>{s[12]}</button><button className="secondary" onClick={listen}>{s[13]}</button></div>{heard&&<p>{heard}</p>}{matched&&<button className="primary" onClick={()=>{if(confirm(matched==='acceptTrip'?s[5]:s[8]))act(matched);set('');}}>Confirm · {matched==='acceptTrip'?s[5]:s[8]}</button>}</details>;
}
export default function DriverTools({trip:t,locale}){
  const f=useFleet();const a=account(f,t),s=languages[locale];const [online,setOnline]=useState(()=>typeof navigator==='undefined'||navigator.onLine!==false);
  const [tracking,setTracking]=useState(false);const lastSent=useRef(0);
  useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return ()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);};},[]);
  useEffect(()=>{
    if(!tracking || !t.zone || t.status!=='In Transit' || f.demo || !navigator.geolocation) return;
    const id=navigator.geolocation.watchPosition(({coords})=>{
      const now=Date.now();
      if(now-lastSent.current<30000) return;
      lastSent.current=now;
      f.run('signal',{id:t.id,lat:coords.latitude,lon:coords.longitude});
    },()=>{setTracking(false);f.showToast('Continuous GPS unavailable.','error');},{enableHighAccuracy:true,maximumAge:15000,timeout:12000});
    return ()=>navigator.geolocation.clearWatch(id);
  },[tracking,t.id,t.zone,t.status,f]);
  function position(){
    if(!navigator.geolocation)return f.showToast('Location unavailable.','error');
    navigator.geolocation.getCurrentPosition(({coords})=>f.run('signal',{id:t.id,lat:coords.latitude,lon:coords.longitude}),()=>f.showToast('Location was unavailable. No position saved.','error'),{timeout:12000});
  }
  return <div className="driver-tools mt-4 text-sm">
    <p className="pb-2 text-xs text-slate-500">{online?'Online':'Offline'} · {f.demo?'Saved in this browser':f.queued?f.queued+' pending updates':'Shared fleet'}</p>
    {['Assigned','Driver Accepted'].includes(t.status)&&<details><summary>{s[9]} · {t.inspection||'Pre-trip'}</summary>
      <Entry action="inspect" trip={t} button="Save inspection">{['tyres','lights','body','brakes'].map(k=><Field label={k} key={k} name={k} options={[{value:'',label:'Choose'},'Pass','Issue']}/>)}<Field label="Fault details" name="note" optional/></Entry>
      {t.inspection==='Issue'&&<p role="alert">Departure held. Resolve the fault and inspect again.</p>}
    </details>}
    {['In Transit','Delivered','Completed'].includes(t.status)&&<details><summary>{s[10]} · {t.proofAt?'Saved':t.requireProof?'Required':'Add evidence'}</summary><Proof trip={t}/></details>}
    {t.zone&&t.status==='In Transit'&&!f.demo&&<div className="flex flex-wrap items-center gap-2 py-1">
      <button className={tracking?'primary':'secondary'} onClick={()=>{lastSent.current=0;setTracking(v=>!v);}}>{tracking?'Stop live GPS':'Start live GPS'}</button>
      <button className="secondary" onClick={position}>Share once</button>
      {t.lastSignal&&<a className="text-xs font-semibold text-teal-700 underline" href={`https://www.google.com/maps?q=${t.lastSignal.lat},${t.lastSignal.lon}`} target="_blank" rel="noreferrer">Last ping ({t.lastSignal.km} km) ↗</a>}
    </div>}
    <details><summary>{s[11]} · Khata</summary><Claim trip={t}/><p>Driver balance · {rupees(a.balance)}</p><LedgerRows trip={t} account={{...a,rows:a.rows.filter(r=>r.kind!=='Payment'&&r.kind!=='Waiting')}} review={false}/></details>
  </div>;
}
