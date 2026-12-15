import {account} from '../domain/operations';
import { BarChart3, FileSpreadsheet } from 'lucide-react';
import { useFleet } from '../context/contexts';
import { TelemetryWaveVisual } from '../components/FleetVisuals';

export default function Analytics() {
  const fleet=useFleet();
  const { vehicles, trips, fuelLogs, expenses, exportToCSV } = fleet;
  const sumFreight=(n,t)=>n+account(fleet,t).total;

  const totalRevenue = trips.filter(trip => trip.status === 'Completed').reduce(sumFreight,0);
  const totalOperatingCost = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  const distance = fuelLogs.reduce((sum, log) => sum + Number(log.distance), 0);
  const fuel = fuelLogs.reduce((sum, log) => sum + Number(log.liters), 0);
  const netProfit = totalRevenue - totalOperatingCost;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <span className="mr-3 rounded-xl bg-teal-50 p-2 text-teal-700 ring-1 ring-teal-200/70"><BarChart3 className="w-6 h-6" /></span> Operational Analytics & Fleet ROI
          </h1>
          <p className="text-sm text-slate-500 mt-1">{trips.filter(t=>t.status==='Completed').length} completed trips · Freight includes approved waiting charges. {fleet.demo?'Sample rates default to ₹28,000.':'Missing rates contribute ₹0.'} Costs use recorded expenses.</p>
        </div>

        {/* Quick CSV Export Menu */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportToCSV('trips')}
            className="secondary px-3.5 py-2 text-xs font-bold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>Export Trips CSV</span>
          </button>
          <button
            onClick={() => exportToCSV('fuel')}
            className="secondary px-3.5 py-2 text-xs font-bold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-700" />
            <span>Export Fuel Logs CSV</span>
          </button>
        </div>
      </div>

      <TelemetryWaveVisual title="Fleet Margin & Asset Return" subtitle={`Tracking ${vehicles.length} capital assets · ${distance.toLocaleString('en-IN')} km logged across fuel records`} />

      {/* Top Financial & Efficiency Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <div className="panel-interactive animate-card stagger-1 p-5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated revenue</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-slate-900">₹{totalRevenue.toLocaleString('en-IN')}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Completed loads · agreed or sample rates</p>
        </div>

        <div className="panel-interactive animate-card stagger-2 p-5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Operating Costs</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-slate-900">₹{totalOperatingCost.toLocaleString('en-IN')}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Fuel + Maintenance + Tolls</p>
        </div>

        <div className="panel-interactive animate-card stagger-3 p-5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Estimated profit</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-emerald-600">₹{netProfit.toLocaleString('en-IN')}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Estimated revenue less recorded expenses</p>
        </div>

        <div className="panel-interactive animate-card stagger-4 p-5">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fleet Avg Burn Rate</span>
          <div className="flex items-baseline space-x-1 mt-2">
            <span className="text-2xl font-black text-teal-700">{distance ? (100 * fuel / distance).toFixed(1) + ' L/100 km' : '—'}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Based on recorded fuel logs</p>
        </div>
      </div>

      {/* Asset Performance & ROI Table (PDF Section 15.2) */}
      <div className="panel animate-card overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Vehicle Capital ROI & Cost Breakdown</h2>
            <p className="text-xs text-slate-500">Asset acquisition versus lifetime maintenance & fuel expenditure</p>
          </div>
          <button
            onClick={() => exportToCSV('vehicles')}
            className="text-xs font-bold text-teal-700 hover:text-teal-800 bg-teal-50 px-3 py-1.5 rounded-lg transition"
          >
            Export Master CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left border-collapse">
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
                const estRev = trips.filter(trip => trip.vehicleId === v.id && trip.status === 'Completed').reduce(sumFreight,0);
                const opCost = expenses.filter(expense => expense.vehicleId === v.id).reduce((sum, expense) => sum + Number(expense.amount), 0);
                const netReturn = estRev - opCost;
                const roiPct = v.cost ? Math.round((netReturn / v.cost) * 100) + '% of Capex' : 'Cost unavailable';

                return (
                  <tr key={v.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{v.name}</div>
                      <div className="text-xs text-slate-400 font-mono">{v.reg} • {v.type}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700">
                      ₹{v.cost.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-600">
                      {v.odometer.toLocaleString('en-IN')} km
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-800">
                      ₹{estRev.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      ₹{opCost.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">₹{netReturn.toLocaleString('en-IN')}</div>
                      <div className="text-[11px] text-slate-500">{roiPct}</div>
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
