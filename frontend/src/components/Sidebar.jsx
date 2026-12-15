import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  PanelsTopLeft,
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
  Route
} from 'lucide-react';
import { useAuth } from '../context/contexts';

export default function Sidebar({ onNavigate }) {
  const location = useLocation();
  const { logout, role, currentUser } = useAuth();

  const allNavItems = [
    { 
      name: 'Command Center', 
      path: '/', 
      icon: <LayoutDashboard className="w-5 h-5" />, 
      roles: ['Fleet Manager', 'Safety Officer', 'Financial Analyst'] 
    },
    { name:'Operations',path:'/operations',icon:<PanelsTopLeft className="size-5"/>,roles:['Fleet Manager','Safety Officer','Financial Analyst'] },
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
      roles: ['Fleet Manager']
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
      name: 'Driver view', path: '/driver', icon: <Route className="size-5" />, roles: currentUser.demo ? ['Fleet Manager', 'Driver'] : ['Driver']
    },
    {
      name: 'Vehicle QR',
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

  const navItems = allNavItems.filter(item => item.roles.includes(role));

  return (
    <aside className="w-64 bg-gradient-to-b from-[#0b192c] via-[#10243b] to-[#0d2236] text-slate-300 min-h-dvh flex flex-col justify-between shrink-0 border-r border-white/10 shadow-xl">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400/25 to-teal-500/10 text-teal-300 ring-1 ring-teal-300/30 shadow-inner">
              <Route className="size-6" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight leading-none">
                TransitOPS
              </h1>
              <p className="text-[10px] text-teal-300/80 font-bold tracking-widest uppercase mt-1">Smart Operations</p>
            </div>
          </div>

        </div>

        {/* Navigation List */}
        <nav className="p-4 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Main Operations
          </div>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onNavigate}
                className={`group flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white font-semibold shadow-md shadow-teal-950/40 ring-1 ring-teal-400/30'
                    : 'text-slate-300 hover:text-white hover:bg-white/10 hover:translate-x-0.5'
                }`}
              >
                <span className={`transition-transform duration-200 group-hover:scale-105 ${isActive ? 'text-teal-200' : 'text-slate-400 group-hover:text-teal-300'}`}>{item.icon}</span>
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info & Logout */}
      <div className="p-4 border-t border-white/10">
        <div className="bg-white/5 backdrop-blur-xs rounded-xl p-3 mb-3 border border-white/10 flex items-center justify-between text-xs">
          <div>
            <p className="text-white font-semibold text-xs">{currentUser.displayName}</p>
            <p className="text-teal-200/80 text-[11px] truncate max-w-[140px]">{role}</p>
          </div>
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400"></span>
          </span>
        </div>

        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 bg-white/5 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 border border-white/10 hover:border-rose-400/30 active:scale-[0.98]"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Session</span>
        </button>
      </div>
    </aside>
  );
}
