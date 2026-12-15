import operationsHubImg from '../assets/visuals/operations-hub.jpg';

export function OperationsHubArtwork({ className = '', alt = 'TransitOPS connected logistics network' }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b192c] ${className}`}>
      <img
        src={operationsHubImg}
        alt={alt}
        className="h-full w-full object-cover object-center opacity-90 transition-transform duration-700 hover:scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0b192c]/90 via-[#0b192c]/30 to-teal-500/10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-teal-300/30 bg-[#0b192c]/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-teal-200 backdrop-blur-md"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" />
        Live corridor mesh
      </span>
    </div>
  );
}

export function TruckShowcaseVisual({ label = 'Commercial Fleet Unit', sub = 'Telemetry & payload ready', accent = 'teal' }) {
  const glow = accent === 'amber' ? '#f59e0b' : '#2dd4bf';
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 hero-banner p-5 text-white">
      <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="glass-pill mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-300 animate-pulse" />
            {label}
          </span>
          <p className="text-sm font-medium text-slate-300">{sub}</p>
        </div>
        <svg viewBox="0 0 280 112" aria-hidden="true" className="h-24 w-56 shrink-0 animate-float">
          <defs>
            <linearGradient id="truckBody" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
            <linearGradient id="truckCab" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e3a5f" />
              <stop offset="100%" stopColor="#0f253d" />
            </linearGradient>
            <linearGradient id="roadGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor={glow} stopOpacity="0.65" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <rect x="8" y="92" width="264" height="3" rx="1.5" fill="url(#roadGlow)" />
          <line x1="20" y1="98" x2="88" y2="98" stroke={glow} strokeOpacity="0.35" strokeWidth="2" strokeDasharray="8 6" className="animate-dash-flow" />
          <rect x="26" y="24" width="144" height="54" rx="8" fill="url(#truckBody)" />
          <rect x="34" y="32" width="128" height="4" rx="2" fill={glow} opacity="0.85" />
          <rect x="34" y="42" width="76" height="3" rx="1.5" fill="#94a3b8" opacity="0.45" />
          <path d="M174 36H216L238 56V78H174V36Z" fill="url(#truckCab)" stroke="#334155" strokeWidth="1.5" />
          <path d="M184 42H212L228 56H184V42Z" fill="#38bdf8" opacity="0.32" />
          <rect x="234" y="64" width="7" height="6" rx="2" fill="#fde047" />
          <g>
            <circle cx="66" cy="82" r="13" fill="#0f172a" stroke="#64748b" strokeWidth="2.5" />
            <circle cx="66" cy="82" r="5" fill={glow} />
            <circle cx="136" cy="82" r="13" fill="#0f172a" stroke="#64748b" strokeWidth="2.5" />
            <circle cx="136" cy="82" r="5" fill={glow} />
            <circle cx="208" cy="82" r="13" fill="#0f172a" stroke="#64748b" strokeWidth="2.5" />
            <circle cx="208" cy="82" r="5" fill={glow} />
          </g>
        </svg>
      </div>
    </div>
  );
}

export function TelemetryWaveVisual({ title = 'Telemetry & Spend Curve', subtitle = 'Real-time anomaly & ROI monitoring' }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 hero-banner p-5 text-white">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <span className="glass-pill">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            {title}
          </span>
          <p className="text-sm text-slate-300">{subtitle}</p>
        </div>
        <svg viewBox="0 0 320 88" aria-hidden="true" className="h-20 w-72 shrink-0">
          <defs>
            <linearGradient id="curveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M10 68 C 52 60, 74 26, 118 36 C 162 46, 188 18, 232 24 C 266 28, 286 14, 310 12 L 310 82 L 10 82 Z" fill="url(#curveFill)" />
          <path d="M10 68 C 52 60, 74 26, 118 36 C 162 46, 188 18, 232 24 C 266 28, 286 14, 310 12" fill="none" stroke="#2dd4bf" strokeWidth="3" strokeLinecap="round" />
          <path d="M10 74 C 65 70, 96 54, 146 58 C 194 62, 224 40, 310 46" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 5" className="animate-dash-flow" />
          <circle cx="118" cy="36" r="4.5" fill="#0b192c" stroke="#2dd4bf" strokeWidth="2.5" />
          <circle cx="232" cy="24" r="4.5" fill="#0b192c" stroke="#2dd4bf" strokeWidth="2.5" />
          <circle cx="310" cy="12" r="5" fill="#2dd4bf" />
        </svg>
      </div>
    </div>
  );
}
