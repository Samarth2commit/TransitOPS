import React from 'react';
import { 
  Truck, 
  MapPin, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowRight, 
  Bot, 
  Sparkles, 
  Wrench, 
  Fuel, 
  Activity, 
  TrendingUp, 
  CheckCircle,
  Plus
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { 
    vehicles, 
    drivers, 
    trips, 
    maintenanceLogs, 
    fuelLogs, 
    runHackathonDemoSimulation 
  } = useFleet();

  // Dynamic calculated KPIs
  const totalFleet = vehicles.length;
  const availableVehicles = vehicles.filter(v => v.status === 'Available').length;
  const inShopVehicles = vehicles.filter(v => v.status === 'In Shop').length;
  const activeTrips = trips.filter(t => t.status === 'On Trip' || t.status === 'Dispatched').length;
  
  const avgSafetyScore = drivers.length > 0 
    ? Math.round(drivers.reduce((acc, d) => acc + (d.score || 0), 0) / drivers.length)
    : 94;

  const fuelAnomaliesCount = fuelLogs.filter(f => f.severity === 'High Risk' || f.severity === 'Suspicious').length;
  const fleetUtilization = totalFleet > 0 ? Math.round(((totalFleet - availableVehicles) / totalFleet) * 100) : 68;

  // Dynamic attention items
  const attentionItems = [];
  
  // Check expiring licenses
  drivers.forEach(d => {
    const daysLeft = Math.ceil((new Date(d.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (daysLeft <= 7 && daysLeft > 0) {
      attentionItems.push({
        id: `att-lic-${d.id}`,
        title: `License Expiring Soon (${daysLeft} days)`,
        detail: `Driver ${d.name} (${d.category}) requires license renewal before dispatch.`,
        severity: 'warning',
        link: '/drivers'
      });
    }
  });

  // Check fuel anomalies
  fuelLogs.filter(f => f.severity === 'High Risk').slice(0, 2).forEach(f => {
    attentionItems.push({
      id: `att-fuel-${f.id}`,
      title: `High Risk Fuel Anomaly (+${f.deviation}%)`,
      detail: `${f.vehicleName}: ${f.liters}L filled vs ${f.expectedFuel}L expected. Flagged for review.`,
      severity: 'danger',
      link: '/fuel'
    });
  });

  // Check active maintenance
  maintenanceLogs.filter(m => m.status === 'In Progress').slice(0, 2).forEach(m => {
    attentionItems.push({
      id: `att-maint-${m.id}`,
      title: `Vehicle In Shop: ${m.type}`,
      detail: `${m.vehicleName} is undergoing maintenance. Excluded from dispatch pool.`,
      severity: 'info',
      link: '/maintenance'
    });
  });

  return (
    <div className="space-y-8">
      {/* Top Header & Demo Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Fleet Command Center</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time telematics, intelligence alerts, and multi-factor dispatch.</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={runHackathonDemoSimulation}
            className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:opacity-95 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md shadow-indigo-500/20 transition transform active:scale-95"
          >
            <Sparkles className="w-4 h-4 animate-spin-slow" />
            <span>Run Hackathon Demo Flow</span>
          </button>
          
          <Link
            to="/trips"
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Trip</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Fleet */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fleet Assets</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl"><Truck className="w-4 h-4" /></div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900">{totalFleet}</span>
            <span className="text-xs text-emerald-600 font-bold">{availableVehicles} Available</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>In Shop: <strong>{inShopVehicles}</strong></span>
            <span>Utilization: <strong>{fleetUtilization}%</strong></span>
          </div>
        </div>

        {/* Active Trips */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Dispatches</span>
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl"><MapPin className="w-4 h-4" /></div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900">{activeTrips}</span>
            <span className="text-xs text-purple-600 font-bold">On Route</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>All Trips: <strong>{trips.length}</strong></span>
            <Link to="/trips" className="text-blue-600 font-semibold hover:underline">Track &rarr;</Link>
          </div>
        </div>

        {/* Avg Safety Score */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Driver Safety</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl"><ShieldCheck className="w-4 h-4" /></div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-slate-900">{avgSafetyScore}<span className="text-lg font-normal text-slate-400">/100</span></span>
            <span className="text-xs text-emerald-600 font-bold">High Standing</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>Active Drivers: <strong>{drivers.length}</strong></span>
            <Link to="/drivers" className="text-emerald-600 font-semibold hover:underline">Roster &rarr;</Link>
          </div>
        </div>

        {/* AI Fuel Anomalies */}
        <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Fuel Anomalies</span>
            <div className="p-2 bg-red-50 text-red-600 rounded-xl"><AlertTriangle className="w-4 h-4" /></div>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-black text-red-600">{fuelAnomaliesCount}</span>
            <span className="text-xs text-red-700 font-bold bg-red-50 px-2 py-0.5 rounded-full">High Priority</span>
          </div>
          <div className="mt-3 text-xs text-slate-500 flex items-center justify-between pt-2 border-t border-slate-100">
            <span>Logs Analyzed: <strong>{fuelLogs.length}</strong></span>
            <Link to="/fuel" className="text-red-600 font-semibold hover:underline">Review &rarr;</Link>
          </div>
        </div>
      </div>

      {/* Operations Intelligence & Requires Attention Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Decision Intelligence Card (PDF Differentiator 1 & 2) */}
        <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-6 -top-6 w-36 h-36 bg-blue-600/20 rounded-full blur-2xl pointer-events-none"></div>
          
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2 bg-blue-500/20 border border-blue-400/30 px-3 py-1 rounded-full">
                <Bot className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-blue-300">Operations Intelligence</span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">LIVE SCORING</span>
            </div>

            <h3 className="text-xl font-bold mb-2">Smart Decision Engine</h3>
            <p className="text-slate-400 text-xs leading-relaxed mb-6">
              Multi-factor algorithms continuously evaluate fleet capacity, safety scores, and fuel burn rates to suggest optimal assignments.
            </p>

            <div className="space-y-3 bg-slate-800/60 rounded-2xl p-4 border border-slate-700/60 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Best Match Score</span>
                <span className="text-emerald-400 font-bold">94/100 (Optimal)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Top Recommended Pair</span>
                <span className="text-white font-semibold">Truck-03 + Amit Verma</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Est. Fuel Savings</span>
                <span className="text-blue-400 font-bold">+12.4% vs heuristics</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
            <Link
              to="/trips"
              className="text-xs text-blue-400 hover:text-blue-300 font-bold flex items-center group"
            >
              <span>Test Smart Dispatch</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 transition group-hover:translate-x-1" />
            </Link>
            <span className="text-[11px] text-slate-500">Decision Model v2.0</span>
          </div>
        </div>

        {/* Requires Attention Section (PDF 15) */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-xs border border-slate-200/80 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h2 className="text-lg font-bold text-slate-900">Requires Attention</h2>
              </div>
              <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full font-bold">
                {attentionItems.length} Action Items
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {attentionItems.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-sm">
                  <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                  All fleet operations are within standard operating parameters!
                </div>
              ) : (
                attentionItems.map(item => (
                  <div key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                    <div className="flex items-start space-x-3">
                      <div className={`w-2 h-2 mt-2 rounded-full shrink-0 ${
                        item.severity === 'danger' ? 'bg-red-500' :
                        item.severity === 'warning' ? 'bg-amber-500' : 'bg-blue-500'
                      }`}></div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{item.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                    <Link
                      to={item.link}
                      className="text-xs font-bold text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition shrink-0"
                    >
                      Resolve
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
            <span>Automated operational compliance alerts</span>
            <Link to="/alerts" className="text-blue-600 font-bold hover:underline">All Alerts &rarr;</Link>
          </div>
        </div>
      </div>

      {/* Live Activity Feed */}
      <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Live Telematics & Activity Stream</h2>
          </div>
          <span className="text-xs font-semibold text-slate-400 flex items-center">
            <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-ping"></span> Real-time Sync
          </span>
        </div>

        <div className="divide-y divide-slate-50">
          {trips.slice(0, 3).map(t => (
            <div key={t.id} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50/60 transition">
              <div className="flex items-center space-x-4">
                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-900">{t.tripNumber || t.id}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      t.status === 'On Trip' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      t.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      'bg-slate-50 text-slate-700 border-slate-200'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {t.source} &rarr; {t.destination} • <strong>{t.driverName}</strong> ({t.vehicleName})
                  </p>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-400">{t.dispatchedAt || 'Today'}</span>
            </div>
          ))}

          {fuelLogs.slice(0, 2).map(f => (
            <div key={f.id} className="p-4 sm:p-5 flex items-center justify-between hover:bg-slate-50/60 transition">
              <div className="flex items-center space-x-4">
                <div className={`p-2.5 rounded-xl ${f.severity === 'High Risk' ? 'bg-red-50 text-red-600' : 'bg-cyan-50 text-cyan-600'}`}>
                  <Fuel className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-900">Fuel Log: {f.vehicleName}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      f.severity === 'High Risk' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {f.severity} ({f.deviation > 0 ? `+${f.deviation}%` : 'Normal'})
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{f.liters}L Diesel recorded • {f.reason}</p>
                </div>
              </div>
              <span className="text-xs font-medium text-slate-400">{f.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
