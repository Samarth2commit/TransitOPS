import { useState } from 'react';
import { useFleet } from '../context/contexts';
import { demoRoles } from '../domain/session';

export default function TeamAccess() {
  const { members, drivers, run, demo, busy } = useFleet();
  const [form,set] = useState({ email:'', role:'Driver', driverId:'' });
  async function save(e) {
    e.preventDefault();
    if (await run('setRole',form)) set({email:'',role:'Driver',driverId:''});
  }
  return <details className="panel p-5">
    <summary className="cursor-pointer text-sm font-bold text-teal-800">Team access · Assign roles ({members.length})</summary>
    <p className="mt-2 text-sm text-slate-600">{demo?'Practice with a fictional address. Roles are stored in this browser. Use Preview role above to try a view.':'Grant access to a verified account. Server-approved managers keep their access.'}</p>
    <form onSubmit={save} className="mt-4 grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <label className="label">Team email<input required type="email" className="field" placeholder="driver@example.com" value={form.email} onChange={e=>set({...form,email:e.target.value})}/></label>
      <label className="label">Role<select className="field" value={form.role} onChange={e=>set({...form,role:e.target.value})}>{demoRoles.map(role=><option key={role}>{role}</option>)}</select></label>
      {form.role==='Driver' && <label className="label">Roster driver<select required className="field" value={form.driverId} onChange={e=>set({...form,driverId:e.target.value})}><option value="">Select driver</option>{drivers.map(d=><option value={d.id} key={d.id}>{d.name}</option>)}</select></label>}
      <button disabled={busy} className="primary">Save role</button>
    </form>
    {members.map(m=><div key={m.id} className="mt-3 flex flex-wrap items-center gap-3 text-sm"><strong>{m.email}</strong>{m.role} {drivers.find(d=>d.id===m.driverId)?.name}
      {m.role==='Driver' && !m.driverId && <span className="text-amber-800">Awaiting roster link. Add a driver, then choose Edit to link this account.</span>}
      <button className="secondary" onClick={()=>set(m)}>Edit</button><button className="danger" onClick={()=>run('setRole',{...m, role:'Remove'})}>Remove</button></div>)}
  </details>;
}
