import { useState } from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/contexts';

export default function MainLayout() {
  const { role, currentUser } = useAuth();
  const [menu, setMenu] = useState(false);
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const allowed = {
    'Safety Officer': ['/', '/vehicles', '/drivers', '/maintenance', '/alerts','/operations'],
    'Financial Analyst': ['/', '/fuel', '/analytics', '/alerts','/operations']
  };
  if (allowed[role] && !allowed[role].includes(location.pathname)) return <Navigate to="/" replace />;
  if (!currentUser.demo && role === 'Fleet Manager' && location.pathname === '/driver') return <Navigate to="/trips" replace />;
  if (role === 'Driver' && !['/driver','/scanner','/alerts'].includes(location.pathname)) {
    return <Navigate to="/driver" replace />;
  }

  return (
    <div className="flex min-h-screen text-slate-800" onKeyDown={event => { if (event.key === 'Escape') setMenu(false); }}>
      {menu && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-xs lg:hidden" onClick={() => setMenu(false)} />}
      <div className={`${menu ? 'fixed inset-y-0 left-0 z-40 animate-enter' : 'hidden'} lg:sticky lg:top-0 lg:block h-dvh overflow-y-auto`}>
        <Sidebar onNavigate={() => setMenu(false)} />
      </div>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar toggleMenu={() => setMenu(!menu)} />
        <main className="flex-1 p-4 md:p-7 overflow-y-auto max-w-7xl w-full mx-auto">
          <div key={location.pathname} className="animate-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
