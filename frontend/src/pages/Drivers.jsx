import { useState, useEffect } from 'react';
import { Users, Plus, ShieldCheck } from 'lucide-react';

export default function Drivers() {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    setDrivers([
      { id: '1', name: 'John Doe', license: 'DL-123456', score: 98, status: 'Available' },
      { id: '2', name: 'Jane Smith', license: 'DL-987654', score: 85, status: 'On Trip' },
      { id: '3', name: 'Bob Wilson', license: 'DL-456789', score: 40, status: 'Suspended' }
    ]);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center">
          <Users className="w-6 h-6 mr-3 text-indigo-500" /> Driver Management
        </h1>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center shadow-sm transition">
          <Plus className="w-4 h-4 mr-2" /> Register Driver
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">License No.</th>
              <th className="px-6 py-4 font-medium">Safety Score</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {drivers.map((d) => (
              <tr key={d.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-4 font-medium text-slate-700">{d.name}</td>
                <td className="px-6 py-4 text-slate-500">{d.license}</td>
                <td className="px-6 py-4 flex items-center">
                  <ShieldCheck className={`w-4 h-4 mr-2 ${d.score >= 90 ? 'text-emerald-500' : d.score >= 70 ? 'text-amber-500' : 'text-red-500'}`} />
                  <span className={`font-semibold ${d.score >= 90 ? 'text-emerald-700' : d.score >= 70 ? 'text-amber-700' : 'text-red-700'}`}>{d.score}/100</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    d.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                    d.status === 'On Trip' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    'bg-red-50 text-red-700 border-red-200'
                  }`}>
                    {d.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
