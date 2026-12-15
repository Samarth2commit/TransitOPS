import { Bell, Menu, RefreshCw, LogOut, FlaskConical, Sheet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth, useFleet } from '../context/contexts';
import Feedback from './Feedback';

export default function Navbar({ toggleMenu }) {
  const { role, demoRoles, loginAsRole, logout } = useAuth();
  const { notifications, demo, refresh, busy, reset } = useFleet();
  const unread = notifications.filter(n=>n.channel==='In-app' && !n.readAt).length;
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white/85 px-4 py-3 text-sm backdrop-blur-md sm:px-7">
      <div className="flex items-center gap-3">
        <button aria-label="Open navigation" className="rounded-lg p-1.5 text-slate-700 transition hover:bg-slate-100 lg:hidden" onClick={toggleMenu}><Menu className="size-5" /></button>
        {demo ? <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900"><FlaskConical className="size-3.5 text-amber-600" />Local demo<span className="hidden sm:inline"> · Messaging off</span></span>
          : <span className="inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800"><Sheet className="size-3.5 text-teal-600" />Google Sheets</span>}
      </div>
      <div className="contents sm:flex sm:items-center sm:gap-3">
        {demo && <>
          <div className="order-last flex w-full items-center justify-between gap-2 sm:order-none sm:w-auto sm:gap-3"><Feedback />
          <button className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900" onClick={() => { if (confirm('Reset sample records in this browser?')) reset(); }}>Reset demo</button>
          <select className="max-w-36 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition focus:border-teal-600 focus:outline-none" aria-label="Preview role" value={role} onChange={event => loginAsRole(event.target.value)}>
            {demoRoles.map(name => <option key={name}>{name}</option>)}
          </select></div>
        </>}
        <button className="ml-auto rounded-lg p-2 text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 sm:ml-0" aria-label="Refresh fleet" title="Refresh fleet" disabled={busy} onClick={refresh}><RefreshCw className={`size-4 ${busy ? 'animate-spin text-teal-700' : ''}`} /></button>
        <Link to="/alerts" className="relative mx-2 rounded-lg p-2 text-slate-600 transition hover:bg-teal-50 hover:text-teal-800 sm:mx-0" aria-label={`Alerts, ${unread} unread`}><Bell className="size-4" />{unread > 0 && <span className="absolute -right-0.5 -top-0.5 rounded-full bg-teal-700 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-xs">{unread}</span>}</Link>
        <button className="rounded-lg p-2 text-slate-600 transition hover:bg-rose-50 hover:text-rose-700" aria-label="Sign out" title="Sign out" onClick={logout}><LogOut className="size-4" /></button>
      </div>
    </header>
  );
}
