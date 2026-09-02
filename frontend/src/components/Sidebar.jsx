import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  MapPin, 
  Wrench, 
  Fuel, 
  QrCode, 
  BarChart3, 
  BellRing, 
  LogOut,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { logout, demoRole } = useAuth();

  const allNavItems = [
    { 
      name: 'Command Center', 
      path: '/', 
      icon: <LayoutDashboard className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Safety Officer', 'Financial Analyst'] 
    },
    { 
      name: 'Vehicle Master', 
      path: '/vehicles', 
      icon: <Truck className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Safety Officer'] 
    },
    { 
      name: 'Driver Roster', 
      path: '/drivers', 
      icon: <Users className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Safety Officer'] 
    },
    { 
      name: 'Trips & Dispatch', 
      path: '/trips', 
      icon: <MapPin className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Driver'] 
    },
    { 
      name: 'Maintenance Hub', 
      path: '/maintenance', 
      icon: <Wrench className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Safety Officer'] 
    },
    { 
      name: 'Fuel & Expenses', 
      path: '/fuel', 
      icon: <Fuel className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Financial Analyst'] 
    },
    { 
      name: 'QR Check-In/Out', 
      path: '/scanner', 
      icon: <QrCode className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Driver'] 
    },
    { 
      name: 'Analytics & ROI', 
      path: '/analytics', 
      icon: <BarChart3 className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Financial Analyst'] 
    },
    { 
      name: 'Alerts & Messages', 
      path: '/alerts', 
      icon: <BellRing className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Safety Officer', 'Financial Analyst', 'Driver'] 
    }
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(demoRole));

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 min-h-screen flex flex-col justify-between border-r border-slate-800 shadow-xl shrink-0">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl text-white shadow-md shadow-blue-500/20">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight leading-none">
                Transit<span className="text-blue-400">OPS</span>
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">Smart Operations</p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between bg-slate-800/60 rounded-lg px-3 py-1.5 border border-slate-700/50 text-[11px]">
            <span className="text-slate-400 font-medium">Mode:</span>
            <span className="text-blue-400 font-bold flex items-center">
              <Sparkles className="w-3 h-3 mr-1" /> Decision AI
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="p-4 space-y-1.5">
          <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Main Operations
          </div>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-slate-400'}>{item.icon}</span>
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info & Logout */}
      <div className="p-4 border-t border-slate-800/80">
        <div className="bg-slate-800/40 rounded-xl p-3 mb-3 border border-slate-800 flex items-center justify-between text-xs">
          <div>
            <p className="text-slate-300 font-semibold text-xs">Active Scope</p>
            <p className="text-slate-400 text-[11px] truncate max-w-[120px]">{demoRole}</p>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 bg-slate-800/80 hover:bg-red-500/20 hover:text-red-400 text-slate-400 py-2.5 rounded-xl text-xs font-semibold transition duration-150 border border-slate-700/50"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Session</span>
        </button>
      </div>
    </aside>
  );
}
