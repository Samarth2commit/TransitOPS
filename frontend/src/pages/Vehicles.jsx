import React, { useState } from 'react';
import { 
  Truck, 
  Plus, 
  Search, 
  X
} from 'lucide-react';
import { useAuth, useFleet } from '../context/contexts';

export default function Vehicles() {
  const { role } = useAuth();
  const { vehicles, addVehicle, deleteVehicle } = useFleet();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    reg: '', parking: '',
    name: '',
    model: '',
    type: 'Heavy Truck',
    capacity: '',
    odometer: '',
    cost: '',
    avgFuel: '8.5',
    year: '2024'
  });

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = v.reg.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          v.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.reg || !formData.capacity) {
      alert('Please fill out Registration Number and Payload Capacity!');
      return;
    }

    const success = await addVehicle(formData);
    if (success) {
      setShowAddModal(false);
      setFormData({
        reg: '', parking: '',
        name: '',
        model: '',
        type: 'Heavy Truck',
        capacity: '',
        odometer: '',
        cost: '',
        avgFuel: '8.5',
        year: '2024'
      });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Assigned':
      case 'Reserved':
      case 'On Trip':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'In Shop':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Retired':
        return 'bg-slate-100 text-slate-600 border-slate-300';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <Truck className="w-7 h-7 mr-3 text-blue-600" /> Vehicle Registry & Fleet Master
          </h1>
          <p className="text-sm text-slate-500 mt-1">Manage physical vehicle inventory, payload thresholds, and active statuses.</p>
        </div>

        <button
          hidden={role!=='Fleet Manager'} onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-sm transition transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Vehicle</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by registration, model or type"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
          {['All', 'Available', 'Assigned', 'Reserved', 'On Trip', 'In Shop', 'Retired'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Vehicle Master Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Vehicle / Reg</th>
                <th className="px-6 py-4">Type & Model</th>
                <th className="px-6 py-4">Max Capacity</th>
                <th className="px-6 py-4">Odometer</th>
                <th className="px-6 py-4">Avg Fuel</th>
                <th className="px-6 py-4">Operational Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                    No vehicles found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/60 transition group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{v.reg}</div>
                      <div className="text-xs text-slate-500 font-medium">{v.name}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-slate-800 font-medium">{v.type}</div>
                      <div className="text-xs text-slate-400">{v.model} ({v.year || 2024})</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-800">{v.capacity.toLocaleString('en-IN')}</span>
                      <span className="text-xs text-slate-400 ml-1">kg</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-700">{v.odometer.toLocaleString('en-IN')}</span>
                      <span className="text-xs text-slate-400 ml-1">km</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
                        {v.avgFuel} L/100km
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center space-x-1.5 ${getStatusBadge(v.status)}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        <span>{v.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setSelectedVehicle(v)}
                          className="px-2.5 py-1 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                        >
                          View Details
                        </button>
                        {role === 'Fleet Manager' && v.status === 'Available' && (
                          <button
                            onClick={() => {if (confirm('Remove ' + v.reg + ' from the fleet?')) deleteVehicle(v.id);}}
                            className="px-2.5 py-1 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition"
                            title="Delete Vehicle"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-xl"><Truck className="w-5 h-5" /></div>
                <h2 className="text-lg font-bold text-slate-900">Register New Vehicle</h2>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Registration No *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. TX-12-AB-3456"
                    value={formData.reg}
                    onChange={(e) => setFormData({ ...formData, reg: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Vehicle Name / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. Truck-03"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Model</label>
                  <input
                    type="text"
                    placeholder="e.g. Volvo FH16"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Vehicle Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                  >
                    <option value="Heavy Truck">Heavy Truck</option>
                    <option value="Container">Container Truck</option>
                    <option value="Mini Truck">Mini Truck / LCV</option>
                    <option value="Trailer">Multi-Axle Trailer</option>
                    <option value="Van">Delivery Van</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Max Capacity (kg) *</label>
                  <input
                    type="number"
                    required
                    placeholder="20000"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Odometer (km)</label>
                  <input
                    type="number"
                    placeholder="42000"
                    value={formData.odometer}
                    onChange={(e) => setFormData({ ...formData, odometer: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Avg Fuel (L/100km)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="8.5"
                    value={formData.avgFuel}
                    onChange={(e) => setFormData({ ...formData, avgFuel: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Acquisition Cost (INR)</label>
                  <input
                    type="number"
                    placeholder="4500000"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Year of Make</label>
                  <input
                    type="number"
                    placeholder="2024"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

            <label className="label">Parking location<input className="field" value={formData.parking || ''} onChange={e=>setFormData({...formData,parking:e.target.value})} placeholder="Chakan · Bay 3"/></label>
              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md transition"
                >
                  Register Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vehicle Detail Drawer / Modal */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{selectedVehicle.name}</h2>
                <p className="text-xs text-slate-500 font-mono mt-0.5">{selectedVehicle.reg}</p>
              </div>
              <button onClick={() => setSelectedVehicle(null)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1">Vehicle Type</span>
                <span className="text-sm font-bold text-slate-800">{selectedVehicle.type}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1">Payload Capacity</span>
                <span className="text-sm font-bold text-slate-800">{selectedVehicle.capacity.toLocaleString()} kg</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1">Current Odometer</span>
                <span className="text-sm font-bold text-slate-800">{selectedVehicle.odometer.toLocaleString()} km</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 font-semibold block mb-1">Fuel Baseline</span>
                <span className="text-sm font-bold text-slate-800">{selectedVehicle.avgFuel} L/100km</span>
              </div>
            </div>

            <div className="mt-2 pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(selectedVehicle.status)}`}>
                Status: {selectedVehicle.status}
              </span>
              <button
                onClick={() => setSelectedVehicle(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
