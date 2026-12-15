import { useEffect, useRef, useState } from 'react';
import { FleetContext, useAuth } from './contexts';
import { readDemo, resetDemo, updateDemo } from '../domain/demo';
import { recommend } from '../domain/dispatch';
import { exportCsv } from '../services/exportCsv';

export function FleetProvider({ children }) {
  const { currentUser, logout, apiService } = useAuth();
  const demo = Boolean(currentUser.demo);
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const timer = useRef();
  const pending = useRef(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => demo ? readDemo() : apiService.read())
      .then(result => { if (active) setSnapshot(result); })
      .catch(failure => { if (active) setError(failure.message); });
    return () => { active = false; clearTimeout(timer.current); };
  }, [demo, apiService]);

  function showToast(message, type = 'success') {
    clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), 3000);
  }

  async function run(action, data) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    try {
      let result;
      if (action === 'read') result = demo ? readDemo() : await apiService.read();
      else if (demo && action === 'reset') result = resetDemo();
      else if (demo) {
        const update = () => updateDemo(action, data, snapshot.revision);
        result = navigator.locks ? await navigator.locks.request('transitops-demo', update) : update();
      }
      else result = await apiService.update(action, data, snapshot.revision);
      setSnapshot(result);
      showToast(result.message || 'Fleet updated.');
      return true;
    } catch (failure) {
      showToast(failure.message, 'error');
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  if (!snapshot) return (
    <main className="mx-auto max-w-lg p-8 pt-28">
      <h1 className="text-xl font-bold">{error ? 'Fleet unavailable' : 'Opening your fleet…'}</h1>
      {error && <p role="alert" className="my-4 text-rose-800">{error}</p>}
      {error && <button className="mr-6 font-bold text-teal-700" onClick={() => location.reload()}>Try again</button>}
      <button className="mt-4 underline" onClick={logout}>Sign out</button>
    </main>
  );

  const value = {
    ...snapshot.fleet, channels: snapshot.channels, demo, busy, showToast,
    refresh: () => run('read'), reset: () => run('reset'),
    getSmartDispatchRecommendation: details => recommend(snapshot.fleet, details),
    exportToCSV: type => exportCsv(snapshot.fleet, type),
    addVehicle: data => run('addVehicle', data),
    deleteVehicle: id => run('deleteVehicle', { id }),
    addDriver: data => run('addDriver', data),
    toggleDriverSuspension: id => run('toggleDriverSuspension', { id }),
    createAndDispatchTrip: data => run('dispatch', data),
    run,
    checkIn: (id, code, location) => run('checkIn', { id, code, location }),
    cancelTrip: id => run('cancelTrip', { id }),
    completeTrip: (id, endOdometer, fuelUsed, location) => run('completeTrip', { id, endOdometer, fuelUsed, location }),
    addMaintenanceLog: data => run('addMaintenanceLog', data),
    completeMaintenanceLog: (id, cost, notes) => run('completeMaintenanceLog', { id, cost, notes }),
    logFuelEntry: data => run('logFuelEntry', data),
    addExpense: data => run('addExpense', data),
    refreshDelivery: id => run('refreshDelivery', { id })
  };

  return (
    <FleetContext.Provider value={value}>
      {children}
      {busy && <div role="status" className="fixed inset-x-0 top-0 z-[80] bg-teal-800 py-1 text-center text-xs text-white">Updating fleet…</div>}
      {toast && <div role={toast.type === 'success' ? 'status' : 'alert'} className={`fixed top-1 right-2 sm:bottom-5 sm:right-5 sm:top-auto z-[90] max-w-[85vw] rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-xl ${toast.type === 'success' ? 'bg-teal-800' : 'bg-rose-800'}`}>{toast.message}</div>}
    </FleetContext.Provider>
  );
}
