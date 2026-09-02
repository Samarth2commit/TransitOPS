import React, { useState } from 'react';
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  DollarSign, 
  Fuel, 
  Truck, 
  FileSpreadsheet, 
  Layers,
  ArrowUpRight,
  ShieldCheck
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';

export default function Analytics() {
  const { vehicles, trips, fuelLogs, expenses, exportToCSV } = useFleet();

  const totalRevenue = trips.length * 28000;
  const totalFuelCost = fuelLogs.reduce((acc, f) => acc + (Number(f.cost) || 0), 0);
  const totalExpenseCost = expenses.reduce((acc, e) => acc + (Number(e.amount) || 0), 0);
  const totalOperatingCost = totalFuelCost + totalExpenseCost;
  const netProfit = totalRevenue - totalOperatingCost;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <BarChart3 className="w-7 h-7 mr-3 text-blue-600" /> Operational Analytics & Fleet ROI
          </h1>
          <p className="text-sm text-slate-500 mt-1">Aggregated cost structures, asset ROI performance, and CSV operational reports.</p>
        </div>

        {/* Quick CSV Export Menu */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportToCSV('trips')}
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export Trips CSV</span>
          </button>
          <button
            onClick={() => exportToCSV('fuel')}
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition flex items-center space-x-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-cyan-600" />
            <span>Export Fuel Logs CSV</span>
          </button>
        </div>
      </div>

      {/* Top Financial & Efficiency Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Fleet Revenue</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-slate-900">₹{totalRevenue.toLocaleString()}</span>
          </div>
          <p className="text-xs text-emerald-600 font-semibold mt-1">Based on dispatched loads</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Operating Costs</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-slate-900">₹{totalOperatingCost.toLocaleString()}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Fuel + Maintenance + Tolls</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Net Operating Profit</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-emerald-600">₹{netProfit.toLocaleString()}</span>
          </div>
          <p className="text-xs text-emerald-700 font-semibold mt-1">Healthy operating margin</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fleet Avg Burn Rate</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-cyan-600">8.2 L/100km</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">3.8 km/L efficiency average</p>
        </div>
      </div>

      {/* Asset Performance & ROI Table (PDF Section 15.2) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Vehicle Capital ROI & Cost Breakdown</h2>
            <p className="text-xs text-slate-500">Asset acquisition versus lifetime maintenance & fuel expenditure</p>
          </div>
          <button
            onClick={() => exportToCSV('vehicles')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition"
          >
            Export Master CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Vehicle / Reg</th>
                <th className="px-6 py-4">Acquisition Cost</th>
                <th className="px-6 py-4">Total Odometer</th>
                <th className="px-6 py-4">Est. Revenue</th>
                <th className="px-6 py-4">Operating Cost</th>
                <th className="px-6 py-4">Net Asset Return</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {vehicles.map((v) => {
                const estRev = Math.round(v.odometer * 45);
                const opCost = Math.round(v.odometer * 18);
                const netReturn = estRev - opCost;
                const roiPct = Math.round((netReturn / v.cost) * 100);

                return (
                  <tr key={v.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{v.name}</div>
                      <div className="text-xs text-slate-400 font-mono">{v.reg} • {v.type}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">
                      ₹{v.cost.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600">
                      {v.odometer.toLocaleString()} km
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      ₹{estRev.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      ₹{opCost.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-emerald-600">+₹{netReturn.toLocaleString()}</div>
                      <div className="text-[11px] text-slate-400">{roiPct}% of Capex</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        v.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        v.status === 'On Trip' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
