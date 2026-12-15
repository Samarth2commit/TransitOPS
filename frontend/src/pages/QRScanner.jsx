import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { Camera, Upload, Printer } from 'lucide-react';
import { useAuth, useFleet } from '../context/contexts';
import { vehicleCode } from '../domain/fleet';

function decode(source, width, height) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1400 / Math.max(width,height));
  canvas.width = Math.round(width*scale);
  canvas.height = Math.round(height*scale);
  const context = canvas.getContext('2d');
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0,0,canvas.width,canvas.height);
  return jsQR(pixels.data, pixels.width, pixels.height)?.data;
}

function CameraScan({ onScan, onStop, facing }) {
  const video = useRef(null);
  const [error,setError] = useState('');
  useEffect(()=>{
    let active = true, stream, timer;
    const stop = () => { clearInterval(timer); stream?.getTracks().forEach(track=>track.stop()); };
    (async()=>{
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:facing } });
        if (!active) return stop();
        const view = video.current;
        view.srcObject = stream;
        await view.play();
        if (!active) return;
        timer = setInterval(()=>{
          if (!view.videoWidth) return;
          const code = decode(view,view.videoWidth,view.videoHeight);
          if (code) { stop(); onScan(code); }
        }, 250);
      } catch {
        stop();
        if (active) setError('Camera unavailable. Allow camera access or upload the QR image.');
      }
    })();
    return ()=>{active=false;stop();};
  }, [facing, onScan]);
  return <div className="relative overflow-hidden rounded-2xl border border-teal-400/30 bg-[#0b192c]">
    <video ref={video} muted playsInline className="max-h-64 w-full object-cover"/>
    <div aria-hidden="true" className="animate-scan-beam pointer-events-none absolute inset-x-4 top-2 h-0.5 bg-gradient-to-r from-transparent via-teal-400 to-transparent shadow-[0_0_12px_#2dd4bf]"/>
    {error && <p role="alert" className="p-3 text-xs font-semibold text-rose-200">{error}</p>}
    <div className="p-2"><button className="secondary w-full" onClick={onStop}>Stop camera</button></div>
  </div>;
}

function VehicleScanner({trip}) {
  const { checkIn, demo, busy, showToast } = useFleet();
  const { role } = useAuth();
  const navigate = useNavigate();
  const [camera, setCamera] = useState('');
  const [url,setUrl] = useState('');
  const payload = vehicleCode(trip);
  useEffect(()=>{
    if (role==='Fleet Manager') QRCode.toDataURL(payload,{width:320,margin:3}).then(setUrl);
  },[payload, role]);
  async function scan(code) {
    setCamera('');
    if (!code) return showToast('No readable QR found. Try another image.', 'error');
    if (await checkIn(trip.id, code, trip.parking)) navigate('/driver?trip='+trip.id);
  }
  async function upload(event) {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    try {
      const bitmap = await createImageBitmap(file);
      const code = decode(bitmap, bitmap.width, bitmap.height);
      bitmap.close();
      scan(code);
    } catch { showToast('Select a readable PNG or JPEG image.', 'error'); }
  }
  return <article className="panel animate-card space-y-4 overflow-hidden">
    <div className="hero-banner flex items-center justify-between gap-2 p-5 text-white"><strong className="font-mono text-lg">{trip.vehicleReg}</strong><span className="badge">{trip.status}</span></div>
    <div className="space-y-4 px-5 pb-5">
    <p className="text-sm text-slate-700">{trip.source} → {trip.destination}<br/><span className="text-xs text-slate-500">{trip.driverName} · {trip.parking}</span></p>
    <div className="no-print grid gap-2">
      {trip.status==='Driver Accepted' && (role==='Driver' || demo) ? <>
        {camera ? <><CameraScan facing={camera} onScan={scan} onStop={()=>setCamera('')}/><button className="secondary" onClick={()=>setCamera(camera==='user'?'environment':'user')}>Switch camera</button></> : <button className="primary" onClick={()=>setCamera('environment')}><Camera size={17}/>Start camera</button>}
        <label className="secondary relative cursor-pointer focus-within:ring-2"><Upload size={16}/>Upload QR image<input type="file" aria-label="Upload QR image" accept="image/png,image/jpeg" className="absolute inset-0 w-full cursor-pointer opacity-0" onChange={upload}/></label>
        {demo && <button className="secondary" disabled={busy} onClick={async()=>{
          const canvas = document.createElement('canvas');
          await QRCode.toCanvas(canvas,payload,{width:320});
          scan(decode(canvas,canvas.width,canvas.height));
        }}>Simulate scan · demo only</button>}
      </> : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{trip.status === 'Assigned' ? 'Waiting for driver acceptance. Scanning is locked.' : 'The assigned driver can scan this code.'}</p>}
      {(demo || role==='Driver') && <Link className="secondary" to={'/driver?trip='+trip.id}>Back to driver view</Link>}
    </div>
    {url && <div className="border-t border-slate-200 pt-4 text-center"><strong>{trip.tripNumber} · Vehicle QR</strong><img src={url} alt="Assigned vehicle QR" className="mx-auto my-2 w-52 rounded-2xl border border-slate-200 p-2 shadow-xs"/><p className="mb-3 text-sm text-slate-600">Place this trip’s code on the assigned truck.</p><div className="no-print flex flex-wrap justify-center gap-2"><a download={trip.tripNumber+'.png'} href={url} className="secondary">Download QR</a><button className="secondary" onClick={()=>window.print()}><Printer size={16}/>Print manifest</button></div></div>}
    </div>
  </article>;
}

export default function QRScanner() {
  const { trips } = useFleet();
  const [params,set] = useSearchParams();
  const jobs = trips.filter(t=>['Assigned','Driver Accepted'].includes(t.status));
  const trip = params.has('trip') ? jobs.find(t=>t.id===params.get('trip')) : jobs[0];
  return <section className="mx-auto max-w-lg space-y-4"><h1 className="title">Vehicle QR</h1>
    <label className="label no-print">Assignment<select className="field" value={trip?.id || ''} onChange={e=>set({trip:e.target.value})}><option value="" disabled>Select an assignment</option>{jobs.map(t=><option key={t.id} value={t.id}>{t.tripNumber} · {t.vehicleReg}</option>)}</select></label>
    {trip ? <VehicleScanner key={trip.id} trip={trip}/> : <p className="panel p-5">No pending departure selected. The same QR cannot start a journey twice.</p>}
  </section>;
}
