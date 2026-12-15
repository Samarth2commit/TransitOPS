import { Bell, Menu, RefreshCw, LogOut, FlaskConical, Sheet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth, useFleet } from '../context/contexts';
import Feedback from './Feedback';

export default function Navbar({ toggleMenu }) {
  const { role, demoRoles, loginAsRole, logout } = useAuth();
  const { notifications, demo, refresh, busy, reset } = useFleet();
  const unread = notifications.filter(n=>n.channel==='In-app' && !n.readAt).length;
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 text-sm sm:px-7">
      <div className="flex items-center gap-3">
        <button aria-label="Open navigation" className="lg:hidden" onClick={toggleMenu}><Menu className="size-5" /></button>
        {demo ? <span className="flex items-center gap-2 font-semibold text-amber-800"><FlaskConical className="size-4" />Local demo<span className="hidden sm:inline"> · Messaging off</span></span>
          : <span className="flex items-center gap-2 font-semibold text-teal-800"><Sheet className="size-4" />Google Sheets</span>}
      </div>
      <div className="contents sm:flex sm:items-center sm:gap-4">
        {demo && <>
          <div className="order-last flex w-full items-center justify-between gap-2 sm:order-none sm:w-auto sm:gap-4"><Feedback />
          <button className="text-xs font-semibold text-slate-600 hover:underline" onClick={() => { if (confirm('Reset sample records in this browser?')) reset(); }}>Reset demo</button>
          <select className="max-w-32 rounded-lg border border-slate-200 p-2 text-xs" aria-label="Preview role" value={role} onChange={event => loginAsRole(event.target.value)}>
            {demoRoles.map(name => <option key={name}>{name}</option>)}
          </select></div>
        </>}
        <button className="ml-auto sm:ml-0" aria-label="Refresh fleet" title="Refresh fleet" disabled={busy} onClick={refresh}><RefreshCw className={`size-4 ${busy ? 'animate-spin' : ''}`} /></button>
        <Link to="/alerts" className="relative mx-3 sm:mx-0" aria-label={`Alerts, ${unread} unread`}><Bell className="size-5" />{unread > 0 && <span className="absolute -right-2 -top-2 rounded-full bg-teal-700 px-1 text-[10px] font-bold text-white">{unread}</span>}</Link>
        <button aria-label="Sign out" title="Sign out" onClick={logout}><LogOut className="size-5" /></button>
      </div>
    </header>
  );
}
