import { reminders } from '../domain/insights';
import { ArrowRight, ArrowUpRight, Fuel, Plus, Route, ShieldAlert, Sparkles, Truck, Users, Wrench, CircleAlert, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth, useFleet } from '../context/contexts';
import { fleetDate } from '../domain/fleet';
import { recommend } from '../domain/dispatch';
import FleetMap from '../components/FleetMap';
import { OperationsHubArtwork } from '../components/FleetVisuals';

export default function Dashboard() {
  const manager = (useAuth()?.role ?? 'Fleet Manager') === 'Fleet Manager';
  const fleet = useFleet();
  const { vehicles, drivers, trips, notifications, fuelLogs, maintenanceLogs, demo } = fleet;
  const today = fleetDate(new Date().toISOString());
  const available = vehicles.filter(v => v.status === 'Available');
  const ready = drivers.filter(d => d.status === 'Available' && d.expiryDate >= today);
  const active = trips.filter(t => t.status === 'In Transit');
  const assigned = trips.filter(t => ['Assigned', 'Driver Accepted'].includes(t.status));
  const notices = reminders(fleet, today);
  const issues = [
    ...drivers.filter(d => d.expiryDate < today && d.status !== 'Suspended').map(d => [ShieldAlert, 'Expired licence', d.name + ' · ' + d.expiryDate, '/drivers', true]),
    ...trips.filter(t => (t.status === 'Draft' && recommend(fleet, t).error) || (['Assigned', 'Driver Accepted'].includes(t.status) && drivers.find(d => d.id === t.driverId)?.expiryDate < today)).map(t => [CircleAlert, 'Assignment blocked', t.tripNumber + ' · ' + t.cargoWeight.toLocaleString('en-IN') + ' kg', '/trips?trip=' + t.id, true]),
    ...notifications.filter(n => ['failed', 'unconfirmed', 'undelivered', 'quota exhausted'].includes(n.status)).map(n => [Bell, n.channel + ' · ' + n.status, n.recipient, '/alerts', true]),
    ...fuelLogs.filter(f => f.severity !== 'Normal' && !f.reviewedAt).map(f => [Fuel, 'Fuel anomaly', f.vehicleName + ' · +' + f.deviation + '%', '/fuel']),
    ...maintenanceLogs.filter(m => m.status === 'In Progress').map(m => [Wrench, 'In maintenance', m.vehicleName + ' · ' + m.type, '/maintenance'])
  ];
  const cards = [
    ['Fleet size', vehicles.length, available.length + ' ready to assign', Truck, '/vehicles', 'text-teal-700 bg-teal-50'],
    ['In transit', active.length, assigned.length + ' awaiting departure', Route, '/trips', 'text-cyan-700 bg-cyan-50'],
    ['Ready drivers', ready.length, drivers.length + ' on the roster', Users, '/drivers', 'text-emerald-700 bg-emerald-50'],
    ['In workshop', vehicles.filter(v => v.status === 'In Shop').length, 'Service records', Wrench, '/maintenance', 'text-amber-700 bg-amber-50']
  ];
  return (
    <div className="space-y-5">
      <section className="hero-banner animate-card overflow-hidden rounded-3xl p-5 text-white sm:p-6">
        <div className="grid items-center gap-5 lg:grid-cols-[1.2fr_0.95fr]">
          <div>
            <p className="glass-pill mb-3">
              <Sparkles size={13} className="text-amber-300" />
              {demo ? 'Western India · Sample fleet' : 'Operations'}
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Fleet overview</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
              Monitor live corridors, driver readiness, compliance blocks and open deliveries in one unified dispatch command center.
            </p>
            {manager && (
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link className="primary" to="/trips?new=1"><Plus size={16} />New dispatch</Link>
                {demo && <Link className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20" to="/driver">Driver view <ArrowUpRight size={16} /></Link>}
              </div>
            )}
          </div>
          <OperationsHubArtwork className="h-36 sm:h-44" alt="TransitOPS active corridors overview" />
        </div>
      </section>

      <section aria-label="Fleet totals" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([title, value, sub, Icon, path, tone], idx) => (
          <Link key={title} to={path} className={`panel-interactive animate-card stagger-${idx + 1} p-4`}>
            <div className="flex items-center justify-between gap-1 text-sm font-semibold text-slate-600">
              <span>{title}</span>
              <span className={`rounded-xl p-2 ${tone}`}><Icon className="size-4 shrink-0" /></span>
            </div>
            <p className="my-1.5 text-3xl font-extrabold tracking-tight text-slate-950 tabular-nums">{value}</p>
            <p className="text-xs font-medium text-slate-500">{sub}</p>
          </Link>
        ))}
      </section>

      <div className="grid items-start gap-5 md:grid-cols-[minmax(260px,0.85fr)_1.4fr] xl:grid-cols-[minmax(310px,0.8fr)_1.4fr]">
        <section className="panel animate-card stagger-2 flex h-full flex-col overflow-hidden">
          <h2 className="flex items-center justify-between border-b border-slate-100 px-5 py-4 font-bold text-slate-900">
            Needs attention
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${issues.length ? 'border border-rose-200 bg-rose-50 text-rose-800' : 'border border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{issues.length} open</span>
          </h2>
          <div className="max-h-96 flex-1 divide-y divide-slate-100 overflow-y-auto">
            {issues.map(([Icon, title, detail, path, urgent], index) => (
              <Link key={index} className="group flex items-center gap-3 px-4 py-4 transition-colors hover:bg-slate-50/80" to={path}>
                <span className={'rounded-xl p-2.5 transition-transform duration-200 group-hover:scale-105 ' + (urgent ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/70' : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/70')}>
                  <Icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                  <p className="mt-0.5 text-xs text-slate-600">{detail}</p>
                </div>
                <ArrowUpRight size={16} className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-700" />
              </Link>
            ))}
            {!issues.length && <p className="p-5 text-sm text-slate-500">No open issues.</p>}
          </div>
          <Link className="flex items-center justify-between border-t border-slate-100 px-5 py-3.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-50/50" to="/alerts">
            Message history <ArrowRight size={16} />
          </Link>
        </section>
        <div className="animate-card stagger-3">
          <FleetMap trips={active} />
        </div>
      </div>

      {manager && (
        <div className="panel animate-card stagger-4 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-white via-white to-teal-50/40 p-4 sm:p-5">
          <div>
            <h2 className="font-bold text-slate-950">Operations</h2>
            <p className="text-xs text-slate-600">Trip finances, delivery evidence and fleet planning</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link className="secondary" to="/operations?tab=documents">Documents due · {notices.docs.length}</Link>
            <Link className="secondary" to="/operations?tab=billing">Payment reminders · {notices.dues.length}</Link>
            <Link className="primary" to="/operations"><Sparkles size={15} />Ask fleet assistant</Link>
          </div>
        </div>
      )}

      {manager && (
        <section className="panel animate-card stagger-5 overflow-hidden">
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="font-bold text-slate-950">Recent trips</h2>
            <Link className="text-sm font-semibold text-teal-700 hover:text-teal-900" to="/trips">View all →</Link>
          </header>
          {!trips.length && <Link to="/trips" className="block p-5 text-sm font-semibold text-teal-700 hover:bg-slate-50">Plan your first trip</Link>}
          {trips.slice(0, 5).map(t => (
            <Link key={t.id} to={'/trips?trip=' + t.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-5 py-3.5 text-sm transition-colors hover:bg-teal-50/40">
              <span className="w-24 font-mono text-xs font-bold text-teal-700">{t.tripNumber}</span>
              <strong className="min-w-48 flex-1 text-slate-900">{t.source} → {t.destination}</strong>
              <span className="text-xs text-slate-600">{t.driverName} {t.vehicleReg}</span>
              <span className="badge">{t.status}</span>
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
