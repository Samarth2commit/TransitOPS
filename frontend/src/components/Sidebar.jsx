import { Link, useLocation } from 'react-router-dom';
import { Home, Truck, Users, Map, Settings, LogOut, Wrench, Droplet, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const location = useLocation();
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Home className="w-5 h-5" /> },
    { name: 'Vehicles', path: '/vehicles', icon: <Truck className="w-5 h-5" /> },
    { name: 'Drivers', path: '/drivers', icon: <Users className="w-5 h-5" /> },
    { name: 'Trips', path: '/trips', icon: <Map className="w-5 h-5" /> },
    { name: 'Maintenance', path: '/maintenance', icon: <Wrench className="w-5 h-5" /> },
    { name: 'Fuel & Expense', path: '/fuel', icon: <Droplet className="w-5 h-5" /> },
    { name: 'QR Scanner', path: '/scanner', icon: <QrCode className="w-5 h-5" /> },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white min-h-screen flex flex-col shadow-xl">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-blue-400 tracking-tight">TransitOps</h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => (
          <Link
            key={item.name}
            to={item.path}
            className={`flex items-center px-4 py-3 rounded-lg transition-colors ${
              location.pathname === item.path
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="ml-3 font-medium">{item.name}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={logout}
          className="flex items-center w-full px-4 py-2 text-slate-400 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="ml-3 font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
}
