import { useState, useEffect } from 'react';
import { Truck, Plus, MoreVertical } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const { currentUser } = useAuth();

  useEffect(() => {
    // This will fetch from backend once running
    // fetchVehicles();
    setVehicles([
      { id: '1', reg: 'TX-12-AB-3456', name: 'Volvo FH16', type: 'Heavy Truck', capacity: 20000, status: 'Available' },
      { id: '2', reg: 'MH-04-XY-9876', name: 'Tata Prima', type: 'Container', capacity: 15000, status: 'On Trip' },
      { id: '3', reg: 'DL-01-ZA-1122', name: 'Eicher Pro', type: 'Mini Truck', capacity: 5000, status: 'In Shop' }
    ]);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center">
          <Truck className="w-6 h-6 mr-3 text-blue-500" /> Vehicle Registry
        </h1>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center shadow-sm transition">
          <Plus className="w-4 h-4 mr-2" /> Add Vehicle
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
              <th className="px-6 py-4 font-medium">Registration No.</th>
              <th className="px-6 py-4 font-medium">Vehicle Name</th>
              <th className="px-6 py-4 font-medium">Type</th>
              <th className="px-6 py-4 font-medium">Capacity (kg)</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehicles.map((v) => (
              <tr key={v.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-4 font-medium text-slate-700">{v.reg}</td>
                <td className="px-6 py-4 text-slate-600">{v.name}</td>
                <td className="px-6 py-4 text-slate-500">{v.type}</td>
                <td className="px-6 py-4 text-slate-600 font-medium">{v.capacity.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    v.status === 'Available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                    v.status === 'On Trip' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {v.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="p-1 text-slate-400 hover:text-slate-600 transition"><MoreVertical className="w-5 h-5"/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
