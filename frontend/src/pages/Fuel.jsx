import { useState } from 'react';
import { Droplet, AlertTriangle, TrendingUp } from 'lucide-react';

export default function Fuel() {
  const [logs] = useState([
    { id: '1', date: '2026-08-30', vehicle: 'MH-12-3432', liters: 450, expected: 300, deviation: '50%', severity: 'High Risk' },
    { id: '2', date: '2026-08-29', vehicle: 'TX-12-AB-3456', liters: 120, expected: 115, deviation: '4.3%', severity: 'Normal' },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center">
          <Droplet className="w-6 h-6 mr-3 text-cyan-500" /> Fuel Intelligence Dashboard
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col items-center text-center justify-center h-40">
           <TrendingUp className="w-8 h-8 text-cyan-500 mb-2" />
           <p className="text-slate-500 text-sm font-medium">Avg Fleet Efficiency</p>
           <h2 className="text-2xl font-bold text-slate-800 mt-1">3.8 km/L</h2>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex flex-col items-center text-center justify-center h-40">
           <AlertTriangle className="w-8 h-8 text-red-500 mb-2" />
           <p className="text-slate-500 text-sm font-medium">High Risk Anomalies</p>
           <h2 className="text-2xl font-bold text-slate-800 mt-1">1 Detected</h2>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 flex justify-between">
           <span>Recent Fuel Logs</span>
           <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded">AI Analyzed</span>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white border-b border-slate-200 text-slate-500 text-sm">
              <th className="px-6 py-4 font-medium">Date</th>
              <th className="px-6 py-4 font-medium">Vehicle</th>
              <th className="px-6 py-4 font-medium">Liters Filled</th>
              <th className="px-6 py-4 font-medium">Expected (AI)</th>
              <th className="px-6 py-4 font-medium">Deviation</th>
              <th className="px-6 py-4 font-medium text-right">Anomaly Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-4 font-medium text-slate-700">{l.date}</td>
                <td className="px-6 py-4 text-slate-600 font-medium">{l.vehicle}</td>
                <td className="px-6 py-4 text-slate-600">{l.liters} L</td>
                <td className="px-6 py-4 text-slate-400">{l.expected} L</td>
                <td className="px-6 py-4 text-slate-600">{l.deviation}</td>
                <td className="px-6 py-4 text-right">
                   {l.severity === 'High Risk' ? (
                     <span className="px-3 py-1 bg-red-50 text-red-700 border border-red-200 rounded-full text-xs font-medium inline-flex items-center">
                       <AlertTriangle className="w-3 h-3 mr-1" /> High Risk
                     </span>
                   ) : (
                     <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-xs font-medium">
                       Normal
                     </span>
                   )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
