import React, { useState } from 'react';
import { 
  MapPin, 
  Bot, 
  Navigation, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  X, 
  QrCode, 
  Check, 
  ArrowRight,
  Shield,
  Fuel,
  Scale,
  Ban,
  Clock
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';

export default function Trips() {
  const { 
    trips, 
    vehicles, 
    drivers, 
    getSmartDispatchRecommendation, 
    createAndDispatchTrip, 
    cancelTrip, 
    completeTrip 
  } = useFleet();

  const [statusFilter, setStatusFilter] = useState('All');
  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [selectedManifestTrip, setSelectedManifestTrip] = useState(null);

  // Form State
  const [tripForm, setTripForm] = useState({
    source: 'Pune Logistics Depot',
    destination: 'Nashik Industrial Zone',
    cargoWeight: '450',
    distance: '210'
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [recommendationResult, setRecommendationResult] = useState(null);
  const [selectedPair, setSelectedPair] = useState(null);

  const filteredTrips = trips.filter(t => {
    if (statusFilter === 'All') return true;
    return t.status === statusFilter;
  });

  const handleGetRecommendation = () => {
    if (!tripForm.cargoWeight || !tripForm.distance) {
      alert('Please enter cargo weight and trip distance.');
      return;
    }

    setAiLoading(true);
    setTimeout(() => {
      const result = getSmartDispatchRecommendation(tripForm);
      setRecommendationResult(result);
      if (result.topMatch) {
        setSelectedPair({
          vehicleId: result.topMatch.vehicle.id,
          driverId: result.topMatch.driver.id
        });
      }
      setAiLoading(false);
    }, 600);
  };

  const handleDispatchSubmit = (e) => {
    e.preventDefault();
    if (!selectedPair) {
      alert('Please select a recommended or manual vehicle and driver pair.');
      return;
    }

    const trip = createAndDispatchTrip({
      source: tripForm.source,
      destination: tripForm.destination,
      cargoWeight: tripForm.cargoWeight,
      distance: tripForm.distance,
      vehicleId: selectedPair.vehicleId,
      driverId: selectedPair.driverId
    });

    if (trip) {
      setShowDispatchModal(false);
      setRecommendationResult(null);
      setSelectedPair(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <MapPin className="w-7 h-7 mr-3 text-purple-600" /> Trip Management & Smart Dispatch
          </h1>
          <p className="text-sm text-slate-500 mt-1">Multi-factor AI dispatching, live route monitoring, and lifecycle status transitions.</p>
        </div>

        <button
          onClick={() => {
            setShowDispatchModal(true);
            setRecommendationResult(null);
          }}
          className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center justify-center space-x-2 shadow-sm transition transform active:scale-95"
        >
          <Sparkles className="w-4 h-4" />
          <span>New Smart Dispatch</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-3 rounded-2xl shadow-xs border border-slate-200/80 flex items-center space-x-2 overflow-x-auto">
        {['All', 'On Trip', 'Completed', 'Cancelled'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              statusFilter === st
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st} ({st === 'All' ? trips.length : trips.filter(t => t.status === st).length})
          </button>
        ))}
      </div>

      {/* Trips Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider font-semibold">
                <th className="px-6 py-4">Trip Number</th>
                <th className="px-6 py-4">Route (Origin &rarr; Destination)</th>
                <th className="px-6 py-4">Assigned Vehicle</th>
                <th className="px-6 py-4">Assigned Driver</th>
                <th className="px-6 py-4">Cargo / Distance</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredTrips.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                    No trips recorded under this status.
                  </td>
                </tr>
              ) : (
                filteredTrips.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4 font-mono font-bold text-purple-700">
                      {t.tripNumber || t.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{t.source} &rarr; {t.destination}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{t.dispatchedAt || 'Active'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800">{t.vehicleName}</div>
                      <div className="text-xs text-slate-400 font-mono">{t.vehicleReg}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{t.driverName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-800">{t.cargoWeight.toLocaleString()} kg</span>
                      <span className="text-xs text-slate-400 ml-1">({t.distance} km)</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center space-x-1.5 ${
                        t.status === 'On Trip' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                        t.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        'bg-slate-100 text-slate-600 border-slate-300'
                      }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                        <span>{t.status}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => setSelectedManifestTrip(t)}
                          className="p-1.5 text-slate-500 hover:text-purple-600 bg-slate-100 hover:bg-purple-50 rounded-lg transition"
                          title="View Manifest QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        {t.status === 'On Trip' && (
                          <>
                            <button
                              onClick={() => completeTrip(t.id)}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg transition"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => cancelTrip(t.id)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 text-xs font-semibold rounded-lg transition"
                            >
                              Cancel
                            </button>
                          </>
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

      {/* Smart Dispatch Modal (PDF Section 12 & 20) */}
      {showDispatchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="p-2.5 bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-xl shadow-md">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Smart Dispatch Decision Engine</h2>
                  <p className="text-xs text-slate-500">Multi-factor optimization for vehicle-driver pairing</p>
                </div>
              </div>
              <button onClick={() => setShowDispatchModal(false)} className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
              {/* Trip Requirement Inputs */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider">1. Trip Specifications</h3>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Origin / Source</label>
                  <input
                    type="text"
                    value={tripForm.source}
                    onChange={(e) => setTripForm({ ...tripForm, source: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                    placeholder="e.g. Pune Logistics Depot"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Destination</label>
                  <input
                    type="text"
                    value={tripForm.destination}
                    onChange={(e) => setTripForm({ ...tripForm, destination: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                    placeholder="e.g. Nashik Industrial Zone"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cargo Weight (kg)</label>
                    <input
                      type="number"
                      value={tripForm.cargoWeight}
                      onChange={(e) => setTripForm({ ...tripForm, cargoWeight: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                      placeholder="e.g. 450"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Planned Dist. (km)</label>
                    <input
                      type="number"
                      value={tripForm.distance}
                      onChange={(e) => setTripForm({ ...tripForm, distance: e.target.value })}
                      className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                      placeholder="e.g. 210"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGetRecommendation}
                  disabled={aiLoading}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <Bot className="w-4 h-4 text-purple-400" />
                  <span>{aiLoading ? 'Evaluating Fleet Combinations...' : 'Suggest Best Match'}</span>
                </button>
              </div>

              {/* Recommendation Panel */}
              <div className="bg-purple-50/60 border border-purple-100 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-black text-purple-700 uppercase tracking-wider flex items-center">
                      <Sparkles className="w-3.5 h-3.5 mr-1" /> 2. Decision Intelligence
                    </h3>
                    {recommendationResult?.topMatch && (
                      <span className="text-xs font-bold bg-purple-600 text-white px-2.5 py-0.5 rounded-full">
                        Score {recommendationResult.topMatch.score}/100
                      </span>
                    )}
                  </div>

                  {!recommendationResult ? (
                    <div className="py-12 text-center text-slate-400 text-xs">
                      <Bot className="w-10 h-10 mx-auto text-purple-300 mb-2 opacity-60" />
                      Click <strong>"Suggest Best Match"</strong> to score available vehicles & drivers against capacity, fuel rate, and driver safety records.
                    </div>
                  ) : recommendationResult.error ? (
                    <div className="p-4 bg-red-50 text-red-700 rounded-xl text-xs flex items-start space-x-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{recommendationResult.error}</span>
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs">
                      <div className="bg-white p-3.5 rounded-xl border border-purple-100 shadow-xs">
                        <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wide">Recommended Assignment</span>
                        <div className="font-bold text-slate-900 text-sm mt-0.5">
                          {recommendationResult.topMatch.vehicle.name}
                        </div>
                        <div className="text-slate-600 font-medium">
                          Driver: <strong>{recommendationResult.topMatch.driver.name}</strong> (Safety: {recommendationResult.topMatch.driver.score}/100)
                        </div>
                        <div className="text-slate-400 text-[11px] mt-1">
                          Est. Fuel: {recommendationResult.topMatch.estFuel}L • Est. Cost: ₹{recommendationResult.topMatch.estCost}
                        </div>
                      </div>

                      {/* Multi-Factor Score Bars */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] font-medium text-slate-600">
                        <div className="bg-white p-2 rounded-lg border border-purple-100 flex items-center justify-between">
                          <span>Capacity Fit (30%):</span>
                          <strong className="text-purple-700">{recommendationResult.topMatch.capacityScore}%</strong>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-purple-100 flex items-center justify-between">
                          <span>Fuel Efficiency (20%):</span>
                          <strong className="text-purple-700">{recommendationResult.topMatch.fuelScore}%</strong>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-purple-100 flex items-center justify-between">
                          <span>Driver Safety (20%):</span>
                          <strong className="text-purple-700">{recommendationResult.topMatch.safetyScore}%</strong>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-purple-100 flex items-center justify-between">
                          <span>Maintenance Health (15%):</span>
                          <strong className="text-purple-700">{recommendationResult.topMatch.maintenanceScore}%</strong>
                        </div>
                      </div>

                      {/* Justification Reasons */}
                      <div className="space-y-1 pt-1">
                        {recommendationResult.topMatch.reasons.map((r, idx) => (
                          <div key={idx} className="flex items-start space-x-1.5 text-slate-600">
                            <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {recommendationResult?.topMatch && (
                  <button
                    type="button"
                    onClick={handleDispatchSubmit}
                    className="w-full mt-4 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center space-x-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Accept Recommendation & Dispatch</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manifest QR Code Modal */}
      {selectedManifestTrip && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-in fade-in duration-150">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 mb-4">
              <h3 className="font-bold text-slate-900">Trip Manifest QR</h3>
              <button onClick={() => setSelectedManifestTrip(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-48 h-48 mx-auto bg-slate-50 border-2 border-slate-200 rounded-2xl p-3 flex items-center justify-center shadow-inner mb-4">
              <div className="grid grid-cols-7 gap-1 w-full h-full">
                {Array.from({ length: 49 }).map((_, i) => (
                  <div key={i} className={`rounded-xs ${i % 2 === 0 || i % 5 === 0 ? 'bg-slate-900' : 'bg-transparent'}`}></div>
                ))}
              </div>
            </div>

            <h4 className="font-mono font-bold text-slate-900 text-base">{selectedManifestTrip.tripNumber || selectedManifestTrip.id}</h4>
            <p className="text-xs text-slate-500 mt-1">
              {selectedManifestTrip.source} &rarr; {selectedManifestTrip.destination}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">Vehicle: {selectedManifestTrip.vehicleReg}</p>

            <button
              onClick={() => setSelectedManifestTrip(null)}
              className="mt-6 w-full py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
            >
              Close Manifest
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
