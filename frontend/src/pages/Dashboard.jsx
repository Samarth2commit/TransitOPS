import { useState, useEffect } from 'react';
import { Truck, Map, ShieldCheck, AlertTriangle, ArrowRight, Bot } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState({
    kpis: {
      totalFleet: 124,
      activeTrips: 32,
      avgSafetyScore: 94,
      fuelAnomalies: 2
    },
    recentActivity: [
      { id: 1, action: "Trip Dispatched", detail: "Mumbai to Delhi (TX-12)", time: "10 mins ago" },
      { id: 2, action: "Fuel Logged", detail: "450L for MH-12 (Flagged: High Risk)", time: "1 hr ago" },
      { id: 3, action: "Maintenance Completed", detail: "Brake check for DL-01", time: "3 hrs ago" },
      { id: 4, action: "Trip Completed", detail: "Pune to Surat (MH-04)", time: "5 hrs ago" }
    ]
  });

  useEffect(() => {
    // In production, fetch from /api/analytics/dashboard here.
    // fetch('/api/analytics/dashboard', { headers: { Authorization: `Bearer ${token}` } })
    //   .then(res => res.json()).then(json => setData(json));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Fleet Command Center</h1>
        <div className="bg-white border border-slate-200 shadow-sm rounded-full px-4 py-2 text-sm font-medium text-slate-600 flex items-center">
          <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span> Live Sync Active
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 font-medium">Total Fleet</h3>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Truck className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-slate-800">{data.kpis.totalFleet}</p>
          <div className="mt-2 text-sm text-emerald-600 font-medium flex items-center">
            +4 this month
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 font-medium">Active Trips</h3>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl"><Map className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-slate-800">{data.kpis.activeTrips}</p>
          <div className="mt-2 text-sm text-slate-500 font-medium flex items-center">
            In progress across routes
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 font-medium">Avg Safety Score</h3>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><ShieldCheck className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-slate-800">{data.kpis.avgSafetyScore}/100</p>
          <div className="mt-2 text-sm text-emerald-600 font-medium flex items-center">
            Excellent Standing
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 font-medium">AI Anomalies</h3>
            <div className="p-2 bg-red-50 text-red-600 rounded-xl"><AlertTriangle className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-slate-800">{data.kpis.fuelAnomalies}</p>
          <div className="mt-2 text-sm text-red-600 font-medium flex items-center">
            Requires immediate review
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Activity Feed */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-800">Live Activity Feed</h2>
            <button className="text-sm font-medium text-blue-600 hover:text-blue-800">View All</button>
          </div>
          <div className="divide-y divide-slate-50">
            {data.recentActivity.map(activity => (
              <div key={activity.id} className="p-6 flex items-start hover:bg-slate-50/50 transition">
                <div className={`w-2 h-2 mt-2 rounded-full mr-4 shrink-0 ${
                  activity.action.includes('Fuel') ? 'bg-red-500' : 
                  activity.action.includes('Trip') ? 'bg-purple-500' : 'bg-emerald-500'
                }`}></div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-slate-800">{activity.action}</h4>
                  <p className="text-sm text-slate-500 mt-1">{activity.detail}</p>
                </div>
                <span className="text-xs font-medium text-slate-400">{activity.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insight Panel */}
        <div className="bg-slate-900 rounded-2xl shadow-lg border border-slate-800 p-6 relative overflow-hidden flex flex-col justify-between text-white">
          <div className="absolute top-0 right-0 p-4 opacity-10">
             <Bot className="w-48 h-48" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center space-x-2 text-blue-400 font-bold mb-6">
              <Bot className="w-5 h-5" />
              <span>Mistral Intelligence</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">Fleet Optimization is Optimal</h2>
            <p className="text-slate-400 mb-6 leading-relaxed">
              Based on the last 48 hours of telemetry data, your smart dispatches have saved an estimated <strong>12% in fuel costs</strong> compared to standard heuristics.
            </p>
          </div>
          <button className="relative z-10 w-full bg-white/10 hover:bg-white/20 border border-white/20 text-white py-3 rounded-xl font-medium transition flex items-center justify-center backdrop-blur-sm">
            View AI Reports <ArrowRight className="w-4 h-4 ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
}
