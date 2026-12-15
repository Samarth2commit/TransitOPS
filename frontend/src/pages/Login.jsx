import { ArrowRight, Route, Truck } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/contexts';

export default function Login() {
  const { currentUser, busy, login, error, demoEnabled, loginAsRole, demoOnly } = useAuth();
  if (currentUser) return <Navigate to="/" replace />;

  return (
    <main className="grid min-h-dvh bg-white lg:grid-cols-[1.15fr_1fr]">
      <section className="relative flex flex-col justify-between overflow-hidden bg-[#10243b] px-7 py-8 text-white sm:px-14 lg:p-16">
        <div className="flex items-center gap-3 text-2xl font-black tracking-tight">
          <Route aria-hidden className="size-8 text-teal-300" />TransitOPS
        </div>
        <div className="relative z-10 mt-8 lg:mb-auto lg:mt-[13vh]">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl xl:text-6xl">One fleet.<br /><span className="text-teal-300">Every mile.</span></h1>
          <p className="mt-5 max-w-sm leading-relaxed text-slate-300">Find an available truck, assign a driver and track each dispatch from departure to return.</p>
        </div>
        <svg viewBox="0 0 660 300" aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden w-full lg:block">
          <defs>
            <pattern id="roads" width="126" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
              <path d="M0 0H126V90H0ZM58 0V90M0 44H126" stroke="#25415c" fill="none" />
            </pattern>
          </defs>
          <path d="M0 0H660V300H0Z" fill="url(#roads)" />
          <path d="M-20 235L165 153Q181 146 189 162L211 209Q218 226 236 218L433 130Q450 122 460 140L481 188Q489 205 506 197L690 114" stroke="#54e6d1" strokeWidth="4" fill="none" />
          <g stroke="#54e6d1" strokeWidth="4" fill="#10243b"><circle cx="98" cy="183" r="8" /><circle cx="361" cy="162" r="8" /><circle cx="559" cy="173" r="8" /></g>
          <g fill="#cce9ee" fontSize="13" fontWeight="600"><text x="75" y="155">Pune</text><text x="310" y="132">Sangamner</text><text x="535" y="144">Nashik</text></g>
        </svg>
      </section>
      <section className="flex items-center justify-center p-7 sm:p-12">
        <div className="w-full max-w-sm">
          {import.meta.env.MODE === 'review' || demoOnly ? <>
            <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-teal-700"><Truck className="size-5" aria-hidden />Interactive demo</div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-950">Dispatch your first truck</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Take the fleet manager’s seat. Assign a load, step into the driver’s seat and scan a vehicle QR to start the trip.</p>
            <div className="my-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="flex items-center gap-3 text-lg font-bold text-slate-900">Pune <ArrowRight className="size-4 text-teal-700" /> Nashik</p>
              <p className="mt-1 text-sm text-slate-600">210 km · 450 kg · Trip 105 · Awaiting acceptance</p>
            </div>
            <button onClick={() => loginAsRole('Fleet Manager')} className="flex w-full items-center justify-center gap-3 rounded-xl bg-teal-700 p-3.5 font-bold text-white hover:bg-teal-800">Explore local demo <ArrowRight className="size-5" /></button>
            <p className="mt-4 text-xs leading-5 text-slate-600">No account needed. Use fictional details only. Records stay in this browser. Email and WhatsApp are off.</p>
          </> : <>
          <Truck className="mb-6 size-10 text-teal-700" aria-hidden />
          <h2 className="text-3xl font-bold tracking-tight text-slate-950">Fleet sign-in</h2>
          <p className="mb-7 mt-2 text-sm leading-6 text-slate-600">Use the Google account approved by your fleet manager to access shared records.</p>
          <button disabled={busy} onClick={login} className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 p-3.5 font-semibold text-slate-900 shadow-sm hover:bg-slate-50 disabled:opacity-60">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.99.66-2.25 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.84 14.11a6.61 6.61 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
              <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.54 10.54 0 0 0 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84A6.57 6.57 0 0 1 12 5.36Z" />
            </svg>
            {busy ? 'Checking access…' : 'Sign in with Google'}
          </button>
          {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
          {demoEnabled && <div className="mt-8 border-t border-slate-200 pt-6">
            <button disabled={busy} onClick={() => loginAsRole('Fleet Manager')} className="flex items-center gap-2 text-sm font-bold text-teal-700 hover:underline">Explore local demo <ArrowRight className="size-4" /></button>
            <p className="mt-2 text-xs leading-5 text-slate-500">Sample records stay in this browser. Email and WhatsApp are off.</p>
          </div>}
          </>}
        </div>
      </section>
    </main>
  );
}
