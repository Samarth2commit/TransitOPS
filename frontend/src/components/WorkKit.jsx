import {useRef,useState} from 'react';
import {useFleet} from '../context/contexts';
import {parseSlip} from '../domain/insights';
import {rupees} from '../domain/insights';

export function Panel({title,sub,children,extra}) {
  return <section className="panel work-panel"><div className="flex flex-wrap items-start justify-between gap-2"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div>{extra}</div>{children}</section>;
}
export function Metric({name,value,note}) {return <div className="work-stat"><p>{name}</p><strong>{value}</strong>{note&&<small>{note}</small>}</div>;}
export function Field({label,name,type='text',value,controlled,options,optional=false,...props}) {
  return <label className="label">{label}{options?<select name={name} className="field" defaultValue={value} required={!optional} {...props}>{options.map(x=><option key={x.value??x} value={x.value??x}>{x.label??x}</option>)}</select>:<input name={name} type={type} className="field" step={type==='number'?'any':undefined} defaultValue={value} value={controlled} required={!optional} {...props}/>}</label>;
}
export function Entry({action,trip,children,button,build,after,disabled=false}) {
  const {run,busy,showToast}=useFleet();
  async function submit(e){
    e.preventDefault();const form=e.currentTarget;
    try {
      const data=Object.fromEntries(new FormData(form));
      const values=build?await build(data):data;
      if(await run(action,{...values,id:trip?.id})) {form.reset();after?.();}
    }catch(err){showToast(err.message,'error');}
  }
  return <form onSubmit={submit} className="work-form">{children}<button className="primary" disabled={disabled||busy}>{button}</button></form>;
}
async function thumbnail(file) {
  if(!file)return '';
  if(file.size>10000000)throw Error('Choose an image under 10 MB.');
  const bitmap=await createImageBitmap(file);
  try {
    const canvas=document.createElement('canvas');
    for(const side of [720,520,400,260]){
      const scale=Math.min(1,side/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      const url=canvas.toDataURL('image/jpeg',.62);if(url.length<29500)return url;
    }
    throw Error('Crop the photo and retry.');
  }finally{bitmap.close();}
}
export function Evidence({onImage,label='Attach photo'}) {
  const {showToast}=useFleet();
  const [reading,setReading]=useState(false);
  async function load(event) {
    const input=event.currentTarget;
    setReading(true);
    onImage(null);
    try { onImage(await thumbnail(input.files[0])); }
    catch(err) {
      input.value='';
      onImage('');
      showToast(err.message,'error');
    } finally { setReading(false); }
  }
  return <label className="label">{label}<input disabled={reading} className="field" type="file" accept="image/png,image/jpeg" onChange={load}/></label>;
}
export function Print({title,children}) {
  return <div className="print-record">{children}<button className="secondary no-print" type="button" onClick={e=>{
    const node=e.currentTarget.parentNode;node.classList.add('printing');const oldTitle=document.title;document.title=title;
    try{window.print();}finally{node.classList.remove('printing');document.title=oldTitle;}
  }}>Print / Save PDF</button></div>;
}
export function Proof({trip,enable=true}) {
  const {proofs=[]}=useFleet();const existing=proofs.find(p=>p.tripId===trip.id);
  const canvas=useRef(null),drawing=useRef(false);const [signed,sign]=useState(false);const [image,setImage]=useState('');
  if(existing)return <Print title={'POD-'+trip.tripNumber}><h3>TransitOPS · Proof of delivery</h3><p>{trip.tripNumber} · {trip.vehicleReg} · {trip.source} → {trip.destination}</p>
    <p>Received by {existing.name} at {existing.place}</p><p>{new Date(existing.time).toLocaleString('en-IN')} · {existing.note||'No exceptions recorded'}</p>
    {existing.image&&<img className="max-h-60" alt="Delivery evidence" src={existing.image}/>}{existing.sign&&<img className="max-h-24" alt="Recipient signature" src={existing.sign}/>}</Print>;
  if(!enable||!['In Transit','Delivered'].includes(trip.status))return <p>No delivery evidence yet.</p>;
  function draw(e,start){const c=canvas.current,ctx=c.getContext('2d'),r=c.getBoundingClientRect();const x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;
    if(start){c.setPointerCapture(e.pointerId);drawing.current=true;ctx.beginPath();ctx.moveTo(x,y);return;}
    if(drawing.current){ctx.lineWidth=3;ctx.strokeStyle='#12344a';ctx.lineTo(x,y);ctx.stroke();sign(true);}}
  return <Entry action="saveProof" trip={trip} button="Save delivery proof" disabled={image===null} build={d=>({...d,image,sign:signed?canvas.current.toDataURL():''})}>
    <Field name="name" label="Recipient name"/><Field name="place" label="Delivery location" value={trip.destination}/><Field name="note" label="Damage or shortages (optional)" optional/>
    <Evidence label="Delivery photo" onImage={setImage}/>{image&&<img src={image} className="max-h-32" alt="Preview"/>}
    <div className="col-span-full"><p>Sign here or attach a photo. Use fictional details in the demo.</p><canvas aria-label="Recipient signature" ref={canvas} width="520" height="155" className="w-full touch-none rounded-xl border border-dashed border-slate-400 bg-white" onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e,false)} onPointerUp={()=>{drawing.current=false;}} onPointerCancel={()=>{drawing.current=false;}}/>
    <button className="secondary" type="button" onClick={()=>{canvas.current.getContext('2d').clearRect(0,0,520,155);sign(false);}}>Clear signature</button></div>
  </Entry>;
}
export function Claim({trip}) {
  const [image,setImage]=useState(''),[raw,setRaw]=useState(''),[kind,setKind]=useState('Fuel'),[reading,setReading]=useState(false),[draft,setDraft]=useState({});
  const {showToast}=useFleet();
  async function scan(e){
    const file=e.target.files[0];setImage('');setDraft({});setRaw('');if(!file)return;
    setReading(true);let worker;
    try {
      setImage(await thumbnail(file));
      if(kind!=='Fuel')return;
      const {createWorker}=await import('tesseract.js');
      const root=location.origin+'/assets/';
      worker=await createWorker('eng',1,{workerPath:root+'receipt-worker.js',corePath:root+'receipt-core.js',langPath:root+'ocr',workerBlobURL:false,cacheMethod:'none',errorHandler:()=>{}});
      const result=await worker.recognize(file);setRaw(result.data.text);setDraft(parseSlip(result.data.text));
    }catch{showToast('Unable to read this image. Enter the receipt details manually.','error');}
    finally{await worker?.terminate();setReading(false);}
  }
  function input(name,label,type='text'){return <Field label={label} name={name} type={type} controlled={draft[name]||''} onChange={e=>setDraft({...draft,[name]:e.target.value})}/>;}
  return <Entry action="claim" trip={trip} button="Submit for approval" disabled={reading} after={()=>{setImage('');setRaw('');setDraft({});setKind('Fuel');}} build={d=>({...d,image,driverPaid:d.payer==='Driver'})}>
    <Field name="category" label="Expense type" options={['Fuel','Toll','Allowance','Loading','Maintenance','Other']} onChange={e=>setKind(e.target.value)}/>
    <Field name="payer" label="Paid by" options={['Driver','Company']}/>
    <label className="label col-span-full">{kind==='Fuel'?'Scan fuel receipt · local English OCR':'Attach receipt'}<input disabled={reading} type="file" className="field" accept="image/jpeg,image/png" onChange={scan}/></label>
    {reading&&<p role="status">Reading locally…</p>}{image&&<img className="max-h-28" src={image} alt="Receipt preview"/>}
    {kind==='Fuel'&&<details className="col-span-full"><summary>Review extracted text or paste a receipt</summary><textarea className="field" value={raw} onChange={e=>setRaw(e.target.value)} aria-label="Receipt text"/><button type="button" className="secondary" onClick={()=>setDraft(parseSlip(raw))}>Extract fields</button></details>}
    {input('reference','Receipt number')}{input('note','Station or description')}{input('amount','Receipt total (₹)','number')}
    {kind==='Fuel'&&<>{input('liters','Fuel volume (L)','number')}<Field type="number" name="distance" label="Distance covered (km)" value={trip.distance}/></>}
    <p className="col-span-full">Verify the amount and receipt number before submitting. Only approved costs affect the ledger.</p>
  </Entry>;
}
export function LedgerRows({account:a,trip,review=true}) {
  const {run,busy}=useFleet();
  return <div>{a.rows.map(r=><div key={r.id} className="work-row"><div><strong>{r.kind} · {rupees(r.amount)}</strong><p>{r.category} {r.reference} · {r.note} · {r.status}</p>{r.kind==='Waiting'&&<p>{new Date(r.arrival).toLocaleString()} → {new Date(r.departure).toLocaleString()} · {r.free} h free · {rupees(r.rate)}/h</p>}{r.image&&<details><summary>View receipt</summary><img src={r.image} alt="Claim receipt"/></details>}</div>
  {review&&r.status==='Pending'&&<div className="flex gap-2">{[true,false].map(accept=><button key={String(accept)} disabled={busy} className={accept?'primary':'danger'} onClick={()=>run('reviewEntry',{id:trip.id,entry:r.id,accept})}>{accept?'Approve':'Decline'}</button>)}</div>}</div>)}</div>;
}
