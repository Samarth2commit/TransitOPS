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
    <aside className="w-60 bg-[#10243b] text-slate-300 min-h-dvh flex flex-col justify-between shrink-0">
      <div>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="text-teal-300">
              <Route className="size-8" />
            </div>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight leading-none">
                TransitOPS
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">Smart Operations</p>
            </div>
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
                onClick={onNavigate}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-teal-700 text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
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
            <p className="text-slate-200 font-semibold text-xs">{currentUser.displayName}</p>
            <p className="text-slate-400 text-[11px] truncate max-w-[120px]">{role}</p>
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
