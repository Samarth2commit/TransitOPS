import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Truck, ShieldCheck, Users, Fuel, Sparkles, ArrowRight } from 'lucide-react';

export default function Login() {
  const { login, loginAsRole, currentUser } = useAuth();

  if (currentUser) {
    return <Navigate to="/" replace />;
  }

  const roleOptions = [
    {
      role: 'Fleet Manager',
      desc: 'Full operational control, dispatching & fleet registry',
      icon: <Truck className="w-5 h-5 text-blue-500" />,
      color: 'hover:border-blue-500/50 hover:bg-blue-50/20'
    },
    {
      role: 'Driver',
      desc: 'Assigned route manifest & QR check-in / check-out',
      icon: <Users className="w-5 h-5 text-emerald-500" />,
      color: 'hover:border-emerald-500/50 hover:bg-emerald-50/20'
    },
    {
      role: 'Safety Officer',
      desc: 'Driver compliance, licensing validity & safety scores',
      icon: <ShieldCheck className="w-5 h-5 text-amber-500" />,
      color: 'hover:border-amber-500/50 hover:bg-amber-50/20'
    },
    {
      role: 'Financial Analyst',
      desc: 'Fuel fraud/anomaly detection, cost analytics & ROI',
      icon: <Fuel className="w-5 h-5 text-purple-500" />,
      color: 'hover:border-purple-500/50 hover:bg-purple-50/20'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl p-8 text-center relative z-10">
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-2xl text-white shadow-lg shadow-blue-500/30">
            <Truck className="w-8 h-8" />
          </div>
        </div>
        
        <h1 className="text-3xl font-black text-white tracking-tight">Transit<span className="text-blue-400">OPS</span></h1>
        <p className="text-slate-400 text-sm mt-1 mb-6">Smart Transport Operations & Decision Intelligence Platform</p>

        {/* 1-Click Role Direct Access (Hackathon & Demo Mode) */}
        <div className="space-y-3 mb-6 text-left">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Quick Demo Access (Select Role):</span>
            <span className="text-[10px] font-bold text-blue-400 flex items-center">
              <Sparkles className="w-3 h-3 mr-1" /> Instant Sign-In
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {roleOptions.map((opt) => (
              <button
                key={opt.role}
                onClick={() => loginAsRole(opt.role)}
                className={`p-3.5 bg-slate-800/80 border border-slate-700/80 rounded-2xl transition text-left group flex items-start space-x-3 ${opt.color}`}
              >
                <div className="p-2 bg-slate-900 rounded-xl shrink-0 group-hover:scale-110 transition">
                  {opt.icon}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white group-hover:text-blue-400 transition flex items-center">
                    {opt.role}
                    <ArrowRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition -translate-x-1 group-hover:translate-x-0" />
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{opt.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex py-2 items-center mb-6">
          <div className="flex-grow border-t border-slate-800"></div>
          <span className="flex-shrink mx-4 text-xs text-slate-500 uppercase tracking-wider font-semibold">Or Authenticate</span>
          <div className="flex-grow border-t border-slate-800"></div>
        </div>

        {/* Google Auth Option */}
        <button 
          onClick={login}
          className="w-full flex items-center justify-center space-x-3 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-200 py-3 px-4 rounded-2xl transition shadow-sm font-semibold text-xs"
        >
          <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-4 h-4" alt="Google logo" />
          <span>Sign in with Google (Firebase)</span>
        </button>

        <p className="mt-6 text-[11px] text-slate-500">
          TransitOps • MERN Smart Transport Operations Engine
        </p>
      </div>
    </div>
  );
}
