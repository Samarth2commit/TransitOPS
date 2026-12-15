import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';
import Driver from './pages/Driver';
import Trips from './pages/Trips';
import Maintenance from './pages/Maintenance';
import Fuel from './pages/Fuel';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';
import ProtectedRoute from './components/ProtectedRoute';
import DemoProvider from './context/DemoProvider';

const AuthProvider = import.meta.env.MODE === 'review' ? DemoProvider : lazy(() => import('./context/AuthContext'));
const Operations=lazy(()=>import('./pages/Operations'));
const Tracking=lazy(()=>import('./pages/Tracking'));
const QRScanner = lazy(() => import('./pages/QRScanner'));

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<p className="p-8">Opening workspace…</p>}>
        <BrowserRouter>
          <Routes>
            <Route path="/tracking" element={<Tracking/>} />
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Dashboard />} />
              <Route path="operations" element={<Operations/>} />
              <Route path="vehicles" element={<Vehicles />} />
              <Route path="drivers" element={<Drivers />} />
              <Route path="driver" element={<Driver />} />
              <Route path="trips" element={<Trips />} />
              <Route path="maintenance" element={<Maintenance />} />
              <Route path="fuel" element={<Fuel />} />
              <Route path="scanner" element={<QRScanner />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="alerts" element={<Alerts />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
