import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export default function MainLayout() {
  const { demoRole, currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // Redirect Driver away from Fleet Command Center to QR Scanner / Trips
  if (demoRole === 'Driver' && location.pathname === '/') {
    return <Navigate to="/scanner" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-950/5 text-slate-800 font-sans selection:bg-blue-500 selection:text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar />
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
