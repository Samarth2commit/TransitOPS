import {Link} from 'react-router-dom';
import {reminders} from '../domain/insights';
import {fleetDate} from '../domain/fleet';
import { useState } from 'react';
import { Bell, Mail, MessageCircle, RefreshCw } from 'lucide-react';
import { useFleet } from '../context/contexts';

const icons = { 'In-app': Bell, Email: Mail, WhatsApp: MessageCircle };

export default function Alerts() {
  const notices=reminders(useFleet(),fleetDate(new Date().toISOString()));
  const { notifications, channels, busy, run, refreshDelivery, refresh, demo } = useFleet();
  const [filter, setFilter] = useState('All');
  const visible = notifications.filter(item => filter === 'All' || item.channel === filter);
  return (
    <section className="space-y-6">
      <div>
        {notices.docs.map(d=><Link className="block text-sm font-bold text-teal-800" key={d.id} to="/operations?tab=documents">{d.name} · {d.reference} · {d.days<0?'Expired':([1,7,15,30].find(n=>d.days<=n)+' day reminder')} · {d.expiry}</Link>)}
        {notices.dues.map(t=><Link className="block text-sm font-bold text-teal-800" key={t.id} to={'/operations?tab=billing&trip='+t.id}>Payment due · {t.invoice.number} · {t.invoice.due}</Link>)}
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">Alerts & messages</h1>
        <p className="mt-2 text-sm text-slate-600">Email {channels.email ? 'enabled' : 'off'} · WhatsApp {channels.whatsapp ? 'enabled' : 'off'}. Submitted email means the mail service accepted the request.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {!demo && <button type="button" className="secondary" disabled={busy} onClick={refresh}><RefreshCw className="size-4"/>Refresh status</button>}
        {notifications.some(n=>n.channel==='In-app' && !n.readAt) && <button className="primary" disabled={busy} onClick={()=>run('markRead',{})}>Mark all read</button>}
        {['All', ...Object.keys(icons)].map(channel => <button key={channel} onClick={() => setFilter(channel)} aria-pressed={filter === channel} className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50/40 aria-pressed:border-[#0b192c] aria-pressed:bg-[#0b192c] aria-pressed:text-white">{channel}</button>)}
      </div>
      <ul className="panel divide-y divide-slate-200/80 overflow-hidden">
        {!visible.length && <li className="p-10 text-center text-slate-500">No alerts here yet. Dispatch a trip to record the first one.</li>}
        {visible.map((item, idx) => {
          const Icon = icons[item.channel];
          return <li key={item.id} className={`animate-card stagger-${Math.min(idx+1,6)} flex flex-wrap items-start gap-4 p-5 transition-colors hover:bg-slate-50/70`}>
            <span className="rounded-xl bg-teal-50 p-2.5 text-teal-700 ring-1 ring-teal-200/60"><Icon className="size-5" /></span>
            <div className="min-w-48 flex-1 text-sm">
              <h2 className="font-bold">{item.channel==='In-app' && !item.readAt && <button onClick={()=>run('markRead',{id:item.id})} className="badge mr-2" title="Mark read">Unread</button>}{item.channel} · {item.recipient}</h2>
              <p className="my-1 break-words">{item.message}</p>
              <time className="text-xs text-slate-500">{new Date(item.time).toLocaleString('en-IN')}</time>
              {item.history?.map((h,i)=><p key={i} className="text-xs text-slate-600">{h.status} · {new Date(h.time).toLocaleString('en-IN')}</p>)}
              {item.checkedAt && <p className="text-xs text-slate-500">Checked {new Date(item.checkedAt).toLocaleString('en-IN')}</p>}
            </div>
            <div className="space-y-2 text-right text-xs font-semibold">
              <span className={`inline-block rounded-full px-3 py-1 capitalize ${['recorded', 'delivered', 'read'].includes(item.status) ? 'bg-teal-50 text-teal-800' : 'bg-amber-50 text-amber-900'}`}>{item.status} {item.errorCode}</span>
              {['failed','undelivered','quota exhausted','unconfirmed'].includes(item.status) && <p className="max-w-48 text-rose-700">Check provider history before contacting the recipient again.</p>}
              {item.sid && <button className="flex items-center gap-1 text-teal-700" disabled={busy} onClick={() => refreshDelivery(item.id)}><RefreshCw className="size-3" />Check delivery</button>}
            </div>
          </li>;
        })}
      </ul>
    </section>
  );
}
