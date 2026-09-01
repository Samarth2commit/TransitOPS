import React, { useState } from 'react';
import { Bell, Sparkles, User, CheckCircle2, AlertTriangle, ShieldCheck, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFleet } from '../context/FleetContext';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const { currentUser, demoRole, setDemoRole, logout } = useAuth();
  const { notifications, runHackathonDemoSimulation, clearAllData } = useFleet();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleRoleChange = (e) => {
    setDemoRole(e.target.value);
  };

  const roleColors = {
    'Fleet Manager': 'bg-blue-50 text-blue-700 border-blue-200',
    'Driver': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Safety Officer': 'bg-amber-50 text-amber-700 border-amber-200',
    'Financial Analyst': 'bg-purple-50 text-purple-700 border-purple-200'
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 h-16 flex items-center justify-between px-6 sticky top-0 z-30 shadow-xs">
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:inline">Fleet Telematics Live</span>
        </div>
      </div>
      
      <div className="flex items-center space-x-3">
        {/* 1-Click Interactive Demo Flow Launcher */}
        <button
          onClick={runHackathonDemoSimulation}
          className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-sm hover:shadow transition transform active:scale-95"
          title="Run complete demo flow from Section 20 of plan (Pune -> Nashik)"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Demo Flow</span>
        </button>

        {/* Hackathon Role Switcher */}
        <div className={`flex items-center border rounded-lg px-3 py-1.5 transition ${roleColors[demoRole] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
           <span className="text-[11px] font-bold mr-2 uppercase tracking-wide opacity-80">Role:</span>
           <select 
             value={demoRole} 
             onChange={handleRoleChange}
             className="bg-transparent text-xs font-bold focus:outline-none cursor-pointer pr-1"
           >
             <option value="Fleet Manager">Fleet Manager (All Access)</option>
             <option value="Driver">Driver (Trips & QR)</option>
             <option value="Safety Officer">Safety Officer (Compliance)</option>
             <option value="Financial Analyst">Financial Analyst (Fuel & Cost)</option>
           </select>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifs(!showNotifs)}
            className="p-2 rounded-lg hover:bg-slate-100 relative text-slate-600 transition"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 text-sm">Notifications & Alerts</h3>
                <Link to="/alerts" onClick={() => setShowNotifs(false)} className="text-xs text-blue-600 hover:text-blue-700 font-semibold">View Center</Link>
              </div>
              <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
                {notifications.slice(0, 4).map(n => (
                  <div key={n.id} className="p-3.5 hover:bg-slate-50 transition text-left">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        n.severity === 'danger' ? 'bg-red-100 text-red-700' :
                        n.severity === 'warning' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {n.recipient} • {n.channel}
                      </span>
                      <span className="text-[10px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* User Profile */}
        <div className="relative pl-3 border-l border-slate-200">
          <button 
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center space-x-3 text-left hover:opacity-80 transition"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {demoRole.substring(0, 2).toUpperCase()}
            </div>
            <div className="hidden lg:block">
              <p className="text-xs font-bold text-slate-800">{currentUser?.displayName || demoRole}</p>
              <p className="text-[10px] text-slate-500 font-medium">{demoRole}</p>
            </div>
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in duration-150">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-800">{currentUser?.email || 'manager@transitops.com'}</p>
                <p className="text-[11px] text-slate-500">Access: {demoRole}</p>
              </div>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  clearAllData();
                }}
                className="w-full text-left px-4 py-2 text-xs text-amber-700 hover:bg-amber-50 flex items-center space-x-2 font-medium transition"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Clear Cache (Real Data Only)</span>
              </button>
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                }}
                className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center space-x-2 font-medium transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
