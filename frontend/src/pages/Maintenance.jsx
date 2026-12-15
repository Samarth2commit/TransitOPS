import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  CheckCircle2, 
  DollarSign, 
  X
} from 'lucide-react';
import { useFleet } from '../context/contexts';
import { TruckShowcaseVisual } from '../components/FleetVisuals';

export default function Maintenance() {
  const { 
    vehicles, 
    maintenanceLogs, 
    addMaintenanceLog, 
    completeMaintenanceLog 
  } = useFleet();

  const [statusFilter, setStatusFilter] = useState('All');
  const [showLogModal, setShowLogModal] = useState(false);
  const [completingLog, setCompletingLog] = useState(null);

  // Form states
  const [formData, setFormData] = useState({
    vehicleId: '',
    type: 'Scheduled Service',
    description: '',
    cost: '5000'
  });

  const [completeData, setCompleteData] = useState({
    cost: '',
    notes: 'Completed standard diagnostic inspection and parts replacement.'
  });

  const activeRepairsCount = maintenanceLogs.filter(m => m.status === 'In Progress').length;
  const completedRepairsCount = maintenanceLogs.filter(m => m.status === 'Completed').length;
  const totalSpend = maintenanceLogs.reduce((acc, m) => acc + (Number(m.cost) || 0), 0);

  const availableVehiclesForMaint = vehicles.filter(v => v.status === 'Available');

  const filteredLogs = maintenanceLogs.filter(m => {
    if (statusFilter === 'All') return true;
    return m.status === statusFilter;
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.vehicleId || !formData.description) {
      alert('Please select a vehicle and enter a description!');
      return;
    }

    const success = await addMaintenanceLog(formData);
    if (success) {
      setShowLogModal(false);
      setFormData({
        vehicleId: '',
        type: 'Scheduled Service',
        description: '',
        cost: '5000'
      });
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    if (!completingLog) return;

    if (await completeMaintenanceLog(completingLog.id, completeData.cost, completeData.notes)) setCompletingLog(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <Wrench className="w-7 h-7 mr-3 text-amber-600" /> Maintenance & Repair Operations Hub
          </h1>
          <p className="text-sm text-slate-500 mt-1">Automatic 'In Shop' status transitions, maintenance scheduling, and downtime tracking.</p>
        </div>

        <button
          onClick={() => setShowLogModal(true)}
          className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-sm transition transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Maintenance</span>
        </button>
      </div>

      <TruckShowcaseVisual accent="amber" label="Workshop & Preventive Care" sub={`${activeRepairsCount} vehicles in workshop · ${completedRepairsCount} services completed`} />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="panel-interactive animate-card stagger-1 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active In Shop</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl"><Wrench className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-black text-amber-700">{activeRepairsCount}</span>
          <p className="text-xs text-slate-500 mt-1">Temporarily removed from dispatch pool</p>
        </div>

        <div className="panel-interactive animate-card stagger-2 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Services Completed</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><CheckCircle2 className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-black text-emerald-600">{completedRepairsCount}</span>
          <p className="text-xs text-slate-500 mt-1">Restored to Available fleet status</p>
        </div>

        <div className="panel-interactive animate-card stagger-3 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Maintenance Spend</span>
            <div className="p-2 bg-teal-50 text-teal-700 rounded-xl"><DollarSign className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-black text-slate-900">₹{totalSpend.toLocaleString()}</span>
          <p className="text-xs text-slate-500 mt-1">Direct fleet upkeep expenditure</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="panel p-3 flex items-center space-x-2">
        {['All', 'In Progress', 'Completed'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              statusFilter === st
                ? 'bg-[#0b192c] text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-teal-50 hover:text-teal-900'
            }`}
          >
            {st} ({st === 'All' ? maintenanceLogs.length : maintenanceLogs.filter(m => m.status === st).length})
          </button>
        ))}
      </div>

      {/* Maintenance Table */}
      <div className="panel animate-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4">Service Type</th>
                <th className="px-6 py-4">Repair Scope / Description</th>
                <th className="px-6 py-4">Cost (INR)</th>
                <th className="px-6 py-4">Scheduled Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                    No maintenance records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{m.vehicleName}</div>
                      <div className="text-xs text-slate-400 font-mono">ID: {m.vehicleId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-800">{m.type}</span>
                    </td>
                    <td className="px-6 py-4 max-w-xs">
                      <p className="text-xs text-slate-600 line-clamp-2">{m.description}</p>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">
                      ₹{Number(m.cost).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {m.createdAt}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center space-x-1.5 ${
                        m.status === 'In Progress'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        <span>{m.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {m.status === 'In Progress' && (
                        <button
                          onClick={() => {
                            setCompletingLog(m);
                            setCompleteData({ cost: m.cost, notes: 'Completed standard diagnostic inspection.' });
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-xs transition"
                        >
                          Complete Service
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule Maintenance Modal (PDF Section 8.3) */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-modal">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl"><Wrench className="w-5 h-5" /></div>
                <h2 className="text-lg font-bold text-slate-900">Schedule Vehicle Service</h2>
              </div>
              <button onClick={() => setShowLogModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">
                  Select Available Vehicle *
                </label>
                {availableVehiclesForMaint.length === 0 ? (
                  <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl">
                    No available vehicles eligible for shop scheduling (all are currently On Trip or In Shop).
                  </p>
                ) : (
                  <select
                    required
                    value={formData.vehicleId}
                    onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white"
                  >
                    <option value="">-- Choose Vehicle --</option>
                    {availableVehiclesForMaint.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.reg}) - Capacity: {v.capacity}kg
                      </option>
                    ))}
                  </select>
                )}
                <span className="text-[11px] text-slate-400 mt-1 block">
                  * Scheduling will automatically set vehicle status to <strong>'In Shop'</strong> and exclude it from dispatch.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Service Category</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white"
                >
                  <option value="Scheduled 40K/80K Service">Scheduled 40K/80K Milestone Service</option>
                  <option value="Brake System Overhaul">Brake System Overhaul</option>
                  <option value="Tire Replacement & Balancing">Tire Replacement & Balancing</option>
                  <option value="Engine & Transmission Check">Engine & Transmission Check</option>
                  <option value="Hydraulic / Suspension Repair">Hydraulic / Suspension Repair</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Issue Description / Scope *</label>
                <textarea
                  required
                  rows="3"
                  placeholder="e.g. Brake pad wear indicator triggered; perform brake fluid flush and rotor resurfacing."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Estimated Cost (INR)</label>
                <input
                  type="number"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={availableVehiclesForMaint.length === 0}
                  className="px-6 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold rounded-xl shadow-md transition disabled:opacity-50"
                >
                  Confirm & Move In Shop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Maintenance Modal */}
      {completingLog && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-modal">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900">Complete Vehicle Service</h3>
                <p className="text-xs text-slate-500">{completingLog.vehicleName}</p>
              </div>
              <button onClick={() => setCompletingLog(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCompleteSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Final Actual Cost (INR)</label>
                <input
                  type="number"
                  required
                  value={completeData.cost}
                  onChange={(e) => setCompleteData({ ...completeData, cost: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Completion Notes</label>
                <textarea
                  rows="3"
                  value={completeData.notes}
                  onChange={(e) => setCompleteData({ ...completeData, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                ></textarea>
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-800">
                Vehicle will be restored to <strong>'Available'</strong> status and made available for Smart Dispatch.
              </div>

              <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCompletingLog(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md transition"
                >
                  Restore Vehicle to Available
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
