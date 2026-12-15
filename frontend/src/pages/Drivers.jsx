import { fleetDate } from '../domain/fleet';
import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  Phone, 
  X
} from 'lucide-react';
import TeamAccess from '../components/TeamAccess';
import { useFleet, useAuth } from '../context/contexts';

export default function Drivers() {
  const { role } = useAuth();
  const { drivers, addDriver, toggleDriverSuspension } = useFleet();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Driver Form
  const [formData, setFormData] = useState({
    name: '',
    license: '',
    category: 'Heavy Commercial',
    expiryDate: '',
    phone: '',
    email: '',
    whatsapp: false,
    score: '95'
  });

  const filteredDrivers = drivers.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.license.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          d.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.license || !formData.expiryDate) {
      alert('Please fill out all required fields (Name, License, Expiry Date)!');
      return;
    }

    const success = await addDriver(formData);
    if (success) {
      setShowAddModal(false);
      setFormData({
        name: '',
        license: '',
        category: 'Heavy Commercial',
        expiryDate: '',
        phone: '',
        email: '',
        whatsapp: false,
        score: '95'
      });
    }
  };

  const getExpiryInfo = (dateStr) => {
    if (!dateStr) return { daysLeft: 999, label: 'Valid', status: 'valid' };
    const diffTime = Date.parse(dateStr) - Date.parse(fleetDate(new Date().toISOString()));
    const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (daysLeft < 0) {
      return { daysLeft, label: 'Expired', status: 'expired' };
    } else if (daysLeft <= 7) {
      return { daysLeft, label: `Expires in ${daysLeft} days`, status: 'urgent' };
    } else if (daysLeft <= 30) {
      return { daysLeft, label: `Expires in ${daysLeft} days`, status: 'warning' };
    }
    return { daysLeft, label: dateStr, status: 'valid' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <Users className="w-7 h-7 mr-3 text-indigo-600" /> Driver Management & Compliance
          </h1>
          <p className="text-sm text-slate-500 mt-1">Track driver safety scoring, license validity milestones, and dispatch duty status.</p>
        </div>

        <button hidden={role!=='Fleet Manager'}
          onClick={() => setShowAddModal(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-sm transition transform active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Driver</span>
        </button>
      </div>

      {role === 'Fleet Manager' && <TeamAccess/>}
      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search driver by name, license number, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 md:pb-0">
          {['All', 'Available', 'Assigned', 'Reserved', 'On Trip', 'Suspended'].map((st) => (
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

      {/* Drivers Master Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Driver Profile</th>
                <th className="px-6 py-4">License & Class</th>
                <th className="px-6 py-4">License Validity</th>
                <th className="px-6 py-4">Safety Score</th>
                <th className="px-6 py-4">Duty Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                    No drivers found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((d) => {
                  const expiry = getExpiryInfo(d.expiryDate);
                  return (
                    <tr key={d.id} className="hover:bg-slate-50/60 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-9 h-9 rounded-full bg-indigo-50 text-indigo-700 font-black flex items-center justify-center text-xs border border-indigo-100">
                            {d.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{d.name}</div>
                            <div className="text-xs text-slate-400 flex items-center mt-0.5">
                              <Phone className="w-3 h-3 mr-1" /> {d.phone}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-mono text-xs font-bold text-slate-800">{d.license}</div>
                        <div className="text-xs text-slate-500">{d.category}</div>
                      </td>

                      <td className="px-6 py-4">
                        {expiry.status === 'expired' ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200 inline-flex items-center">
                            <AlertTriangle className="w-3 h-3 mr-1" /> Expired ({d.expiryDate})
                          </span>
                        ) : expiry.status === 'urgent' ? (
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 animate-pulse inline-flex items-center">
                            <Clock className="w-3 h-3 mr-1" /> {expiry.label}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-slate-600">
                            {d.expiryDate}
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-2">
                          <ShieldCheck className={`w-4 h-4 ${
                            d.score >= 90 ? 'text-emerald-500' :
                            d.score >= 75 ? 'text-blue-500' :
                            d.score >= 60 ? 'text-amber-500' : 'text-red-500'
                          }`} />
                          <span className="font-bold text-slate-800">{d.score}/100</span>
                        </div>
                        <div className="w-24 bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              d.score >= 90 ? 'bg-emerald-500' :
                              d.score >= 75 ? 'bg-blue-500' :
                              d.score >= 60 ? 'bg-amber-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${d.score}%` }}
                          ></div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center space-x-1.5 ${
                          d.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          d.status === 'On Trip' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                          'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                          <span>{d.status}</span>
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        {['Available','Suspended'].includes(d.status) && (
                          <button
                            onClick={() => toggleDriverSuspension(d.id)}
                            className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                              d.status === 'Suspended'
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'bg-red-50 text-red-600 hover:bg-red-100'
                            }`}
                          >
                            {d.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register Driver Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl"><Users className="w-5 h-5" /></div>
                <h2 className="text-lg font-bold text-slate-900">Register Driver Profile</h2>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">License Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. MH14-2020009988"
                    value={formData.license}
                    onChange={(e) => setFormData({ ...formData, license: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">License Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
                  >
                    <option value="Heavy Commercial">Heavy Commercial</option>
                    <option value="Heavy Transport">Heavy Transport</option>
                    <option value="Container & Hazmat">Container & Hazmat</option>
                    <option value="Commercial LCV">Commercial LCV</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">License Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91 98000 00000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  />
                </div>
              </div>

              <label className="block text-sm font-semibold">Dispatch email (optional)
                <input type="email" className="mt-1 w-full rounded-xl border border-slate-200 p-2 font-normal" placeholder="driver@example.com" value={formData.email} onChange={event => setFormData({ ...formData, email: event.target.value })} />
              </label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={formData.whatsapp} onChange={event => setFormData({ ...formData, whatsapp: event.target.checked })} />Driver agreed to receive WhatsApp dispatches</label>
              <p className="text-xs text-slate-500">When enabled, these channels receive assignment, departure and completion updates. Local demos never send messages.</p>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Initial Safety Score (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.score}
                  onChange={(e) => setFormData({ ...formData, score: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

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
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl shadow-md transition"
                >
                  Register Driver
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
