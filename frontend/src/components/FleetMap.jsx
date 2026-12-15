import { useEffect, useState } from 'react';
import { Navigation, Pause, Play } from 'lucide-react';

// A local corridor diagram. Coordinates are drawing units, never GPS readings.
const stops = { Surat: [174, 37], Nashik: [316, 113], Mumbai: [164, 193], Pune: [339, 247], Sangamner: [405, 158], 'Chh. Sambhajinagar': [523, 98], Vapi: [184, 110], Thane: [215, 169] };
const bends = { 'Mumbai-Pune': [[216, 202], [234, 221], [260, 221], [290, 243]], 'Nashik-Surat': [[278, 88], [246, 86], [232, 68], [189, 58]], 'Pune-Nashik': [[355, 215], [381, 203], [405, 158], [350, 145]] };
const city = text => Object.keys(stops).find(key => text.toLowerCase().includes(key.toLowerCase()));
function points(a, b) {
  return [stops[a], ...(bends[a + '-' + b] || bends[b + '-' + a]?.slice().reverse() || []), stops[b]];
}
function position(path, progress) {
  const i = progress * (path.length - 1);
  const step = Math.floor(i);
  return path[step].map((coord, axis) => coord + (path[step + 1][axis] - coord) * (i - step));
}

export default function FleetMap({ trips }) {
  const [selected, select] = useState('');
  const [clock, tick] = useState(Date.now);
  const [paused, pause] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => tick(Date.now()), 5000);
    return () => clearInterval(timer);
  }, [paused]);
  const routes = trips.map(t => {
    const from = city(t.source), to = city(t.destination);
    const progress = Math.max(0, Math.min(.98, (clock - Date.parse(t.dispatchedAt)) / 3600000 * 46 / t.distance));
    return { ...t, path: from && to && from !== to && points(from, to), progress };
  });
  const active = routes.find(t => t.id === selected) || routes[0];
  return (
    <section className="panel min-w-0 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
        <h2 className="flex items-center gap-2 font-bold text-slate-900">
          <span className="rounded-lg bg-teal-50 p-1.5 text-teal-700"><Navigation size={16} /></span>
          Fleet map
        </h2>
        <button
          onClick={() => { tick(Date.now()); pause(!paused); }}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${paused ? 'border-slate-200 bg-slate-100 text-slate-700' : 'border-amber-200 bg-amber-50 text-amber-900'}`}
          aria-label={paused ? 'Resume simulation' : 'Pause simulation'}
        >
          {!paused && <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />}
          {paused ? <Play size={12} /> : <Pause size={12} />}
          {paused ? 'Paused' : 'Simulated tracking'}
        </button>
      </header>
      <svg viewBox="0 0 600 292" className="w-full bg-[#e9f1ee]" aria-label="Western India route diagram, simulated positions">
        <defs>
          <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M0 32V0H32" fill="none" stroke="#d5e4dd" /></pattern>
        </defs>
        <rect width="600" height="292" fill="url(#grid)" />
        <path fill="#c4ddd0" opacity=".72" d="M272 0l18 55-30 45 27 17-24 54-23 6-9 32 44 30-18 53h41l16-77-22-24 29-59 8-65L312 0M600 169l-76 21-58 102h134Z" />
        <path fill="#bfe0ec" d="M0 0H121L97 32l-30 5L49 4h-49ZM0 0v292h186l-4-35-13-31 9-12-16-15 9-30 14-9-15-55 8-14-28-35 8-17-7-39Z" />
        <text x="25" y="150" fill="#467387" fontSize="14" fontStyle="italic">Arabian Sea</text>
        <g fill="none" stroke="white" strokeWidth="4" strokeLinejoin="round">
          <path d="M168 0L174 37 184 110 215 169 164 193M215 169L242 157 266 152 316 113 358 103 427 117 523 98 600 87M339 247L423 218 464 175 523 98 509 0M164 193L208 236 213 292M316 113L379 49 441 25 472 0M339 247L319 292M339 247L428 255 526 284 600 280M184 110L230 133 266 152M405 158L464 175 600 156" />
          {Object.keys(bends).map(key => <polyline key={key} points={points(...key.split('-')).join(' ')} />)}
        </g>
        {routes.filter(t => t.path).map(t => (
          <polyline
            key={t.id}
            points={t.path.join(' ')}
            stroke={active.id === t.id ? '#0f766e' : '#647a96'}
            fill="none"
            strokeLinejoin="round"
            strokeWidth={active.id === t.id ? '4.5' : '3.5'}
            className={active.id === t.id && !paused ? 'animate-dash-flow' : ''}
            strokeDasharray={active.id === t.id ? '8 6' : '6 4'}
          />
        ))}
        {Object.entries(stops).map(([name, [x, y]]) => (
          <g key={name} transform={'translate(' + x + ' ' + y + ')'}>
            <circle r="5" fill="#fff" stroke="#334b5c" strokeWidth="2" />
            <text x={name === 'Mumbai' ? -15 : name === 'Pune' ? 18 : 8} textAnchor={name === 'Mumbai' ? 'end' : 'start'} y={name === 'Chh. Sambhajinagar' ? -14 : 17} dx={name === 'Chh. Sambhajinagar' ? -93 : 0} fontSize="15" fontWeight="600" fill="#23374d">{name}</text>
          </g>
        ))}
        {routes.filter(t => t.path).map(t => (
          <g key={t.id} className="cursor-pointer" onClick={() => select(t.id)} transform={'translate(' + position(t.path, t.progress).join(' ') + ')'}>
            <title>{t.vehicleReg}</title>
            <circle r="18" fill="#0d9488" className={!paused && active.id === t.id ? 'beacon-pulse' : ''} opacity=".2" />
            <circle r="13" fill={active.id === t.id ? '#0f766e' : '#435873'} stroke="white" strokeWidth="2" />
            <Navigation x="-7" y="-7" size="14" color="white" />
          </g>
        ))}
      </svg>
      <div className="space-y-2 border-t border-slate-100 p-4 text-sm">
        {active ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <select aria-label="Tracked truck" className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800" value={active.id} onChange={e => select(e.target.value)}>
                {routes.map(t => <option key={t.id} value={t.id}>{t.tripNumber} · {t.vehicleReg}</option>)}
              </select>
              <strong className="text-teal-800 tabular-nums">{Math.floor(active.progress * 100)}% estimated</strong>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div className="animate-bar h-full rounded-full bg-gradient-to-r from-teal-600 to-emerald-500" style={{ width: `${Math.max(4, Math.floor(active.progress * 100))}%` }} />
            </div>
            <p className="font-semibold text-slate-900">{active.source} → {active.destination}</p>
            <p className="text-xs text-slate-500">{active.path ? 'Western India · Schematic' : 'Outside mapped corridors'} · {active.driverName} · Assumes 46 km/h · GPS off</p>
          </>
        ) : 'No trips in transit. Tracking begins after a valid scan.'}
      </div>
    </section>
  );
}
