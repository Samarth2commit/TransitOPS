import { ArrowRight, Route, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/contexts';
import { OperationsHubArtwork } from '../components/FleetVisuals';

export default function Login() {
  const { currentUser, busy, login, error, demoEnabled, loginAsRole, demoOnly, googleReady = true } = useAuth();
  if (currentUser) return <Navigate to="/" replace />;

  return (
    <main className="grid min-h-dvh bg-slate-50 lg:grid-cols-[1.15fr_1fr]">
      <section className="hero-banner relative flex flex-col justify-between overflow-hidden px-7 py-8 text-white sm:px-14 lg:p-14">
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-2xl font-black tracking-tight">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300 ring-1 ring-teal-300/30">
              <Route aria-hidden className="size-6" />
            </span>
            TransitOPS
          </div>
          <span className="glass-pill">
            <Sparkles className="size-3.5 text-amber-300" aria-hidden />
            Western India Corridors
          </span>
        </div>

        <div className="relative z-10 mt-10 space-y-6 lg:my-auto">
          <div className="animate-enter">
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl xl:text-6xl">
              One fleet.<br />
              <span className="bg-gradient-to-r from-teal-300 via-emerald-200 to-amber-200 bg-clip-text text-transparent">
                Every mile.
              </span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
              Find an available truck, assign a driver and track each dispatch from departure to return.
            </p>
          </div>

          <div className="animate-card stagger-2 hidden sm:block max-w-lg shadow-2xl">
            <OperationsHubArtwork className="h-44 sm:h-52" alt="TransitOPS isometric fleet network and freight corridors" />
          </div>
        </div>

        <svg viewBox="0 0 660 220" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden w-full opacity-65 lg:block">
          <defs>
            <pattern id="roads" width="126" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
              <path d="M0 0H126V90H0ZM58 0V90M0 44H126" stroke="#1e3a56" fill="none" />
            </pattern>
          </defs>
          <path d="M0 0H660V220H0Z" fill="url(#roads)" />
          <path d="M-20 185L165 103Q181 96 189 112L211 159Q218 176 236 168L433 80Q450 72 460 90L481 138Q489 155 506 147L690 64" stroke="#2dd4bf" strokeWidth="3.5" fill="none" className="animate-dash-flow" />
          <g stroke="#2dd4bf" strokeWidth="3.5" fill="#0b192c">
            <circle cx="98" cy="133" r="7" />
            <circle cx="361" cy="112" r="7" />
            <circle cx="559" cy="123" r="7" />
          </g>
          <g fill="#cce9ee" fontSize="13" fontWeight="600">
            <text x="75" y="108">Pune</text>
            <text x="310" y="85">Sangamner</text>
            <text x="535" y="96">Nashik</text>
          </g>
        </svg>
      </section>

      <section className="flex items-center justify-center p-7 sm:p-12">
        <div className="panel animate-card w-full max-w-md p-7 sm:p-9">
          {import.meta.env.MODE === 'review' || demoOnly || (demoEnabled && !googleReady && !error) ? <>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-teal-800">
              <Truck className="size-4" aria-hidden />Interactive demo
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950">Dispatch your first truck</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Take the fleet manager’s seat. Assign a load, step into the driver’s seat and scan a vehicle QR to start the trip.</p>
            <div className="my-6 rounded-2xl border border-teal-200/70 bg-gradient-to-br from-slate-50 to-teal-50/50 p-5 shadow-2xs">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2.5 text-lg font-extrabold text-slate-900">Pune <ArrowRight className="size-4 text-teal-700" /> Nashik</p>
                <span className="badge">Trip 105</span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-600">210 km · 450 kg · Awaiting acceptance</p>
            </div>
            <button onClick={() => loginAsRole('Fleet Manager')} className="primary w-full py-3.5 text-base font-bold">
              Explore local demo <ArrowRight className="size-5" />
            </button>
            <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-600">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-teal-700" aria-hidden />
              <span>No account needed. Use fictional details only. Records stay in this browser. Email and WhatsApp are off.</span>
            </p>
          </> : <>
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-200">
              <Truck className="size-6" aria-hidden />
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-950">Fleet sign-in</h2>
            <p className="mb-7 mt-2 text-sm leading-6 text-slate-600">Use the Google account approved by your fleet manager to access shared records.</p>
            <button disabled={busy || !googleReady} onClick={login} className="secondary w-full py-3.5 text-base font-semibold text-slate-900">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
                <path fill="#FBBC05" d="M5.84 14.11a6.61 6.61 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
                <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.54 10.54 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84A6.57 6.57 0 0 1 12 5.36Z" />
              </svg>
              {busy ? 'Checking access…' : 'Sign in with Google'}
            </button>
            {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{error}</p>}
            {demoEnabled && <div className="mt-8 border-t border-slate-200 pt-6">
              <button disabled={busy} onClick={() => loginAsRole('Fleet Manager')} className="inline-flex items-center gap-2 text-sm font-bold text-teal-700 transition hover:text-teal-900 hover:underline">
                Explore local demo <ArrowRight className="size-4" />
              </button>
              <p className="mt-2 text-xs leading-5 text-slate-500">Sample records stay in this browser. Email and WhatsApp are off.</p>
            </div>}
          </>}
        </div>
      </section>
    </main>
  );
}
