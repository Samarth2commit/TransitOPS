import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, CircleCheck, CircleDashed, CircleX, Monitor, RefreshCw, Route, Smartphone, Terminal } from 'lucide-react';
import { manual, optional, phases } from './checklist';

const checklistKey = 'transitops_dispatch_review_v2';
const toolStyle = 'flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-semibold hover:bg-slate-100 aria-pressed:bg-teal-50 aria-pressed:text-teal-800';

function Website() {
  const [phone, setPhone] = useState(false);
  const [width, setWidth] = useState(0);
  const frame = useRef(null);
  const box = useRef(null);
  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidth(entries[0].contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);
  const viewport = phone ? 390 : Math.max(1100, width);
  const scale = Math.min(1, width / viewport) || 1;
  const height = phone ? 690 : Math.max(645, Math.round(510 / scale));
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 p-3">
        <h2 className="ml-1 flex items-center gap-2 text-sm font-bold"><span className="size-2 rounded-full bg-teal-600" /> Website preview</h2>
        <div className="flex flex-wrap items-center gap-1">
          <button className={toolStyle} aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={15} />Desktop</button>
          <button className={toolStyle} aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={15} />Phone</button>
          <button className={toolStyle} title="Reload preview" aria-label="Reload preview" onClick={() => frame.current.contentWindow.location.reload()}><RefreshCw size={15} /></button>
          <a className={toolStyle} href="/" target="_blank" rel="noreferrer">Open site <ArrowUpRight size={15} /></a>
        </div>
      </div>
      <div ref={box} className="flex justify-center border-y border-slate-200 bg-slate-200/50">
        <div style={{ height: height * scale, width: viewport * scale }} className="overflow-hidden">
          <iframe ref={frame} src="/login" title="Interactive TransitOPS site" style={{ transform: `scale(${scale})`, width: viewport, height, transformOrigin: 'top left' }} />
        </div>
      </div>
      <p className="p-4 text-xs leading-5 text-slate-600">Use <strong>Explore local demo</strong> for sample data. No external messages are sent in the demo. Use sample records only.</p>
    </section>
  );
}

function Checklist() {
  const [done, setDone] = useState(() => {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(localStorage.getItem(checklistKey)) || []; } catch { return []; }
  });
  const [open, setOpen] = useState(() => manual.findIndex(([label]) => !done.includes(label)));
  function toggle(label) {
    const next = done.includes(label) ? done.filter(item => item !== label) : [...done, label];
    setDone(next);
    localStorage.setItem(checklistKey, JSON.stringify(next));
    setOpen(manual.findIndex(([name]) => !next.includes(name)));
  }
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight">Dispatch walkthrough</h2>
        <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800" aria-live="polite">{done.length} / {manual.length}</span>
      </header>
      <div className="mb-3 flex gap-1" aria-hidden>{manual.map(([label]) => <span key={label} className={`h-1.5 flex-1 rounded-full ${done.includes(label) ? 'bg-teal-600' : 'bg-slate-100'}`} />)}</div>
      <ol className="divide-y divide-slate-100">
        {manual.map(([label, explanation], index) => <li key={label} className="py-3">
          <div className="flex items-center gap-3">
            <input type="checkbox" aria-label={`Confirm ${label}`} className="size-4 shrink-0 cursor-pointer accent-teal-700" checked={done.includes(label)} onChange={() => toggle(label)} />
            <button className="flex flex-1 items-center justify-between gap-1 text-left text-sm font-semibold" aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)}>
              {index + 1}. {label}<ChevronDown className={open === index ? 'rotate-180' : ''} size={15} />
            </button>
          </div>
          {open === index && <p className="ml-7 mt-2 text-sm leading-5 text-slate-600">{explanation}</p>}
        </li>)}
      </ol>
      <p className="mt-2 text-xs text-slate-500">{done.length === manual.length ? 'Walkthrough complete. Copy your feedback from the demo.' : 'Tick only what you verify. Saved in this browser.'}</p>
      <details className="mt-5 rounded-xl bg-slate-50 p-3 text-sm">
        <summary className="cursor-pointer font-semibold">More checks</summary>
        <ol className="space-y-3 pt-3">{optional.map(([label, help]) => <li key={label}><strong>{label}</strong><p className="text-xs leading-5 text-slate-700">{help}</p></li>)}</ol>
      </details>
      <p className="mt-4 text-xs leading-5 text-slate-600">Send the step number, expected screen and actual result. Leave out account details.</p>
    </aside>
  );
}

function Evidence({ report }) {
  return (
    <section id="results" className="scroll-m-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold"><Terminal size={20} /> Automated checks</h2>
          <p className="mt-1 text-sm text-slate-600">{report ? `Last update ${new Date(report.checkedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST` : 'Run the command from the project root to load results.'}</p>
        </div>
        <code className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-teal-200">npm run phase1:check</code>
      </header>
      <div className="mt-5 divide-y divide-slate-200 border-y border-slate-200">
        {report?.checks.map(check => {
          const Icon = check.status === 'passed' ? CircleCheck : check.status === 'failed' ? CircleX : CircleDashed;
          return <details key={check.command}>
            <summary className="flex cursor-pointer flex-wrap items-center gap-3 py-4 text-sm">
              <Icon size={19} className={check.status === 'passed' ? 'text-teal-700' : 'text-amber-700'} />
              <div className="min-w-40 flex-1"><div className="font-bold">{check.label}</div><p className="text-xs text-slate-600">{check.purpose}</p></div>
              <code className="text-xs text-slate-600">{check.command}</code>
              <span className={`font-semibold ${check.warnings || check.status === 'failed' ? 'text-amber-800' : ''}`}>{check.status !== 'passed' ? check.status : check.warnings ? `${check.warnings} warnings` : check.tests ? `${check.tests} tests passed` : check.status}</span>
              <ChevronDown size={16} />
            </summary>
            <pre className="mb-4 max-h-72 overflow-auto whitespace-pre-wrap rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-teal-100">{check.output || check.status}</pre>
          </details>;
        })}
      </div>
      <p className="mt-5 text-sm text-slate-600">These commands use local data and simulated services. Run npm run test:browser separately for Chrome. Publishing is off.</p>
    </section>
  );
}

function ConnectionStatus() {
  const [health, setHealth] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/health', { signal: controller.signal, cache: 'no-store' });
        const result = await response.json();
        setHealth(response.ok && result.status === 'ok' ? result : {});
      } catch {
        if (!controller.signal.aborted) setHealth({});
      }
    }
    load();
    const timer = setInterval(load, 15000);
    return () => { clearInterval(timer); controller.abort(); };
  }, []);
  if (!health) return <p className="text-xs text-slate-500">Checking local API…</p>;
  if (!health.status) return <p role="status" className="text-sm text-amber-800">API unavailable. Run <code>npm start</code> in a second terminal. The local demo works independently.</p>;
  return <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold" role="status">
    <span className="flex items-center gap-1 text-teal-800"><CircleCheck size={15} />API online</span>
    <span className={health.google ? 'text-slate-700' : 'text-amber-800'}>Manager access · {health.google ? 'List configured' : 'Needs email list'}</span>
    <span className={health.sheets ? 'text-slate-700' : 'text-amber-800'}>Google Sheets · {health.sheets ? 'Settings present' : 'Needs setup'}</span>
  </div>;
}

export default function PhaseOne() {
  const [report, setReport] = useState(null);
  const [phase, setPhase] = useState(2);
  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const response = await fetch('/__phase-one', { cache: 'no-store' });
        const result = response.ok ? await response.json() : null;
        if (active) setReport(result);
      } catch { if (active) setReport(null); }
    }
    refresh();
    const timer = setInterval(refresh, 3000);
    return () => { active = false; clearInterval(timer); };
  }, []);
  const passed = report?.checks.filter(check => check.status === 'passed').length;
  const tests = report?.checks.reduce((total, check) => total + (check.tests || 0), 0);
  return (
    <div className="min-h-dvh bg-[#f3f6fa] pb-12 text-slate-900">
      <header className="bg-[#10243b] text-white">
        <div className="mx-auto flex max-w-[1620px] flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-9">
          <div className="flex items-center gap-3"><Route className="text-teal-300" /><strong className="text-lg tracking-tight">TransitOPS</strong><span className="border-l border-slate-600 pl-3 text-sm text-slate-300">Developer review</span></div>
          <span className="text-xs text-slate-300">Delivery target · 15 Dec 2026, 11:30 AM IST</span>
        </div>
      </header>
      <main className="mx-auto max-w-[1620px] space-y-5 px-4 pt-6 sm:px-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-widest text-teal-700">Phases 1–5 · Demo review</p><h1 className="mt-1 text-3xl font-bold tracking-tight">From assignment to delivery</h1></div>
          <a href="#results" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold shadow-sm hover:border-teal-600">
            {report?.status === 'passed' && <Check size={18} className="text-teal-700" />}
            {report ? `${passed}/${report.checks.length} commands passed · ${tests} tests passed` : 'View test results'} <ChevronDown size={15} />
          </a>
        </div>
        <section aria-label="Development roadmap">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
            {phases.map(([title], index) => <button key={title} aria-pressed={index === phase} onClick={() => setPhase(index)} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-sm font-semibold aria-pressed:border-teal-700 aria-pressed:bg-teal-700 aria-pressed:text-white">
              <span className="font-mono text-xs opacity-80">0{index + 1}</span>{title}
            </button>)}
          </div>
          <p className="mt-2 text-sm text-slate-600"><strong>{phases[phase][2]}</strong> · {phases[phase][1]}</p>
        </section>
        <ConnectionStatus />
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_350px]">
          <Website />
          <Checklist />
        </div>
        <Evidence report={report} />
      </main>
    </div>
  );
}
