import React, { useState } from 'react';
import { 
  Fuel, 
  AlertTriangle, 
  TrendingUp, 
  Plus, 
  Receipt, 
  DollarSign, 
  ShieldAlert, 
  X
} from 'lucide-react';
import { useFleet } from '../context/contexts';

export default function FuelPage() {
  const { run,
    vehicles, 
    fuelLogs, 
    expenses, 
    logFuelEntry, 
    addExpense 
  } = useFleet();

  const [activeTab, setActiveTab] = useState('fuel'); // 'fuel' | 'expenses'
  const [showLogFuelModal, setShowLogFuelModal] = useState(false);
  const [showLogExpenseModal, setShowLogExpenseModal] = useState(false);

  // Fuel Form
  const [fuelForm, setFuelForm] = useState({
    vehicleId: '',
    liters: '45.0',
    distance: '350',
    cost: '4275'
  });

  // Expense Form
  const [expenseForm, setExpenseForm] = useState({
    vehicleId: '',
    category: 'Toll',
    amount: '1200',
    description: 'National Highway FASTag toll charge'
  });

  const highRiskAnomaliesCount = fuelLogs.filter(f => f.severity === 'High Risk').length;
  const totalFuelCost = fuelLogs.reduce((acc, f) => acc + (Number(f.cost) || 0), 0);
  const totalExpensesCost = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);

  const handleFuelSubmit = async (e) => {
    e.preventDefault();
    if (!fuelForm.vehicleId || !fuelForm.liters) {
      alert('Please select vehicle and specify liters filled!');
      return;
    }

    if (await logFuelEntry(fuelForm)) setShowLogFuelModal(false);
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    if (!expenseForm.amount) {
      alert('Please enter expense amount!');
      return;
    }

    if (await addExpense(expenseForm)) setShowLogExpenseModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <Fuel className="w-7 h-7 mr-3 text-cyan-600" /> Fuel Intelligence & Expense Operations
          </h1>
          <p className="text-sm text-slate-500 mt-1">Compare recorded fuel with each vehicle’s expected consumption and review unusual entries.</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowLogFuelModal(true)}
            className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2.5 rounded-xl font-bold flex items-center space-x-2 shadow-sm transition transform active:scale-95 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Log Fuel Refill</span>
          </button>
          <button
            onClick={() => setShowLogExpenseModal(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-xl font-bold flex items-center space-x-2 shadow-sm transition transform active:scale-95 text-xs sm:text-sm"
          >
            <Receipt className="w-4 h-4" />
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fleet Avg Efficiency</span>
            <div className="p-2 bg-cyan-50 text-cyan-600 rounded-xl"><TrendingUp className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-black text-slate-900">3.8 km/L</span>
          <p className="text-xs text-emerald-600 font-semibold mt-1">+4.2% optimal burn rate</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">High Risk Anomalies</span>
            <div className="p-2 bg-red-50 text-red-600 rounded-xl"><AlertTriangle className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-black text-red-600">{highRiskAnomaliesCount} Flagged</span>
          <p className="text-xs text-slate-500 mt-1">Requires immediate financial review</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Operational Spend</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><DollarSign className="w-4 h-4" /></div>
          </div>
          <span className="text-3xl font-black text-slate-900">₹{totalExpensesCost.toLocaleString()}</span>
          <p className="text-xs text-slate-500 mt-1">Fuel: ₹{totalFuelCost.toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('fuel')}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition flex items-center space-x-2 ${
            activeTab === 'fuel'
              ? 'bg-cyan-600 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Fuel className="w-4 h-4" />
          <span>Fuel Intelligence & Anomalies</span>
        </button>
        <button
          onClick={() => setActiveTab('expenses')}
          className={`px-5 py-2 rounded-xl text-sm font-bold transition flex items-center space-x-2 ${
            activeTab === 'expenses'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Receipt className="w-4 h-4" />
          <span>Operating Expenses Ledger</span>
        </button>
      </div>

      {/* Tab 1: Fuel Intelligence Table (PDF Section 11) */}
      {activeTab === 'fuel' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Date / Vehicle</th>
                  <th className="px-6 py-4">Actual Filled</th>
                  <th className="px-6 py-4">Expected Baseline</th>
                  <th className="px-6 py-4">Deviation %</th>
                  <th className="px-6 py-4">Cost (INR)</th>
                  <th className="px-6 py-4">Anomaly Diagnosis & Reason</th>
                  <th className="px-6 py-4 text-right">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {fuelLogs.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{f.vehicleName}</div>
                      <div className="text-xs text-slate-400">{f.date}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">
                      {f.liters} L
                      <div className="text-[11px] text-slate-400 font-normal">{f.distance} km trip</div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 font-medium">
                      {f.expectedFuel} L
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-bold ${
                        f.deviation > 30 ? 'text-red-600' :
                        f.deviation >= 15 ? 'text-amber-600' : 'text-emerald-600'
                      }`}>
                        {f.deviation > 0 ? `+${f.deviation}%` : `${f.deviation}%`}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      ₹{Number(f.cost).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 max-w-sm">
                      <p className="text-xs text-slate-600 line-clamp-2">{f.reason}</p>
                      {f.severity!=='Normal' && (f.reviewedAt ? <span className="badge">Reviewed</span> : <button onClick={()=>run('reviewFuel',{id:f.id})} className="mt-1 text-xs font-bold text-teal-700">Mark reviewed</button>)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center space-x-1.5 ${
                        f.severity === 'High Risk'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : f.severity === 'Suspicious'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        <span>{f.severity}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Expense Ledger */}
      {activeTab === 'expenses' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Description</th>
                  <th className="px-6 py-4">Vehicle ID</th>
                  <th className="px-6 py-4 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {expenses.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">{e.date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        e.category === 'Fuel' ? 'bg-cyan-50 text-cyan-700' :
                        e.category === 'Maintenance' ? 'bg-amber-50 text-amber-700' :
                        e.category === 'Toll' ? 'bg-purple-50 text-purple-700' :
                        'bg-blue-50 text-blue-700'
                      }`}>
                        {e.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-700 font-medium">{e.description}</td>
                    <td className="px-6 py-4 text-xs font-mono text-slate-500">{e.vehicleId || 'Fleet Shared'}</td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                      ₹{Number(e.amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log Fuel Modal (PDF Section 11) */}
      {showLogFuelModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-cyan-100 text-cyan-700 rounded-xl"><Fuel className="w-5 h-5" /></div>
                <h2 className="text-lg font-bold text-slate-900">Record Fuel Refill & Telematics</h2>
              </div>
              <button onClick={() => setShowLogFuelModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFuelSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Vehicle *</label>
                <select
                  required
                  value={fuelForm.vehicleId}
                  onChange={(e) => setFuelForm({ ...fuelForm, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 bg-white"
                >
                  <option value="">-- Select Vehicle --</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.reg}) - Avg Baseline: {v.avgFuel} L/100km
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Liters Filled *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="e.g. 35.0"
                    value={fuelForm.liters}
                    onChange={(e) => setFuelForm({ ...fuelForm, liters: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Distance Traveled (km)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 300"
                    value={fuelForm.distance}
                    onChange={(e) => setFuelForm({ ...fuelForm, distance: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Total Fuel Cost (INR)</label>
                <input
                  type="number"
                  placeholder="e.g. 3325"
                  value={fuelForm.cost}
                  onChange={(e) => setFuelForm({ ...fuelForm, cost: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>

              <div className="p-3 bg-cyan-50 border border-cyan-100 rounded-xl text-xs text-cyan-800 flex items-start space-x-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  The system will automatically calculate deviation against the vehicle's historical baseline and alert the Financial Analyst if &gt;30% anomaly is detected.
                </span>
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLogFuelModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-bold rounded-xl shadow-md transition"
                >
                  Analyze & Record Fuel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Expense Modal */}
      {showLogExpenseModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-slate-900 text-white rounded-xl"><Receipt className="w-5 h-5" /></div>
                <h2 className="text-lg font-bold text-slate-900">Record Operating Expense</h2>
              </div>
              <button onClick={() => setShowLogExpenseModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExpenseSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Category</label>
                <select
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="Toll">Toll & FASTag</option>
                  <option value="Driver Allowance">Driver Food & Night Allowance</option>
                  <option value="Maintenance">Ad-Hoc Road Maintenance</option>
                  <option value="Insurance / Permit">Insurance / State Permit</option>
                  <option value="Other">Other Miscellaneous</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Vehicle (Optional)</label>
                <select
                  value={expenseForm.vehicleId}
                  onChange={(e) => setExpenseForm({ ...expenseForm, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                >
                  <option value="">-- Fleet Shared (None) --</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.reg})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Amount (INR) *</label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 1500"
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Pune expressway electronic toll"
                  value={expenseForm.description}
                  onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLogExpenseModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold rounded-xl shadow-md transition"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
