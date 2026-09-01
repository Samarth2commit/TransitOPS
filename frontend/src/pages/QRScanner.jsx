import React, { useState } from 'react';
import { 
  QrCode, 
  ScanLine, 
  CheckCircle, 
  RefreshCcw, 
  MapPin, 
  Truck, 
  User, 
  ArrowRight,
  Sparkles,
  Printer,
  Compass
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';

export default function QRScannerPage() {
  const { trips, vehicles, completeTrip, showToast } = useFleet();

  const [activeTab, setActiveTab] = useState('scanner'); // 'scanner' | 'generator'
  const [scanType, setScanType] = useState('checkout'); // 'checkin' | 'checkout'
  const [selectedTripId, setSelectedTripId] = useState('');
  
  const [scanState, setScanState] = useState('idle'); // 'idle' | 'scanning' | 'verified'
  const [finalOdometer, setFinalOdometer] = useState('');
  const [actualFuelUsed, setActualFuelUsed] = useState('');

  const activeTrips = trips.filter(t => t.status === 'On Trip');
  const allTrips = trips;

  const handleSimulateScan = (tripId) => {
    setScanState('scanning');
    setTimeout(() => {
      setScanState('verified');
      const trip = trips.find(t => t.id === (tripId || selectedTripId || activeTrips[0]?.id));
      if (trip) {
        setFinalOdometer(trip.startOdometer ? trip.startOdometer + trip.distance : 45200);
        setActualFuelUsed(Math.round((trip.distance * 8.5) / 100));
      }
    }, 1200);
  };

  const handleCheckInComplete = () => {
    showToast("QR Gate Check-In Verified! Trip is now active On Route.", "success");
    setScanState('idle');
  };

  const handleCheckOutComplete = () => {
    const trip = trips.find(t => t.id === (selectedTripId || activeTrips[0]?.id));
    if (trip) {
      completeTrip(trip.id, finalOdometer, actualFuelUsed);
    }
    setScanState('idle');
    setFinalOdometer('');
    setActualFuelUsed('');
  };

  const currentTrip = trips.find(t => t.id === (selectedTripId || activeTrips[0]?.id)) || activeTrips[0] || trips[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <QrCode className="w-7 h-7 mr-3 text-emerald-600" /> Operational QR Check-In / Check-Out
          </h1>
          <p className="text-sm text-slate-500 mt-1">High-speed operational interface for physical dispatch verification and trip return.</p>
        </div>

        {/* Tab Buttons */}
        <div className="flex bg-slate-200/80 p-1 rounded-xl">
          <button
            onClick={() => { setActiveTab('scanner'); setScanState('idle'); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
              activeTab === 'scanner' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5 inline mr-1.5" /> Camera Scanner
          </button>
          <button
            onClick={() => setActiveTab('generator')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition ${
              activeTab === 'generator' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 inline mr-1.5" /> Manifest QR Codes
          </button>
        </div>
      </div>

      {/* Mode 1: Scanner View */}
      {activeTab === 'scanner' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-xs p-6 md:p-8 min-h-[520px] flex flex-col justify-center items-center text-center">
          
          {/* Sub-modes Check-In vs Check-Out */}
          <div className="flex space-x-2 mb-6 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => { setScanType('checkin'); setScanState('idle'); }}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                scanType === 'checkin' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              1. Gate Check-In (Departure)
            </button>
            <button
              onClick={() => { setScanType('checkout'); setScanState('idle'); }}
              className={`px-4 py-1.5 text-xs font-bold rounded-lg transition ${
                scanType === 'checkout' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
              }`}
            >
              2. Depot Check-Out (Return & Complete)
            </button>
          </div>

          {scanState === 'idle' && (
            <div className="max-w-md w-full flex flex-col items-center">
              {/* Select Active Trip */}
              <div className="w-full mb-6 text-left">
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">
                  Select Trip to Scan Manifest:
                </label>
                <select
                  value={selectedTripId}
                  onChange={(e) => setSelectedTripId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
                >
                  {allTrips.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.tripNumber || t.id}: {t.source} &rarr; {t.destination} ({t.status})
                    </option>
                  ))}
                </select>
              </div>

              {/* Viewfinder simulation */}
              <div 
                onClick={() => handleSimulateScan(selectedTripId)}
                className="w-64 h-64 border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-3xl mb-6 relative flex flex-col items-center justify-center bg-slate-50 cursor-pointer group transition"
              >
                <div className="absolute inset-4 border-2 border-emerald-500/30 rounded-2xl group-hover:border-emerald-500 transition"></div>
                <ScanLine className="w-14 h-14 text-slate-400 group-hover:text-emerald-600 transition animate-pulse" />
                <span className="text-[11px] font-bold text-slate-500 group-hover:text-emerald-700 mt-3">
                  Click to Simulate QR Scan
                </span>
              </div>

              <h2 className="text-xl font-bold text-slate-800 mb-1">
                {scanType === 'checkin' ? 'Scan Manifest for Departure Check-In' : 'Scan Manifest for Return Check-Out'}
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                Point your mobile or rugged scanner camera at the physical vehicle manifest code to transition asset statuses.
              </p>

              <button
                onClick={() => handleSimulateScan(selectedTripId)}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-bold text-sm shadow-md transition flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Simulate Camera Scan (Demo Mode)</span>
              </button>
            </div>
          )}

          {scanState === 'scanning' && (
            <div className="flex flex-col items-center py-12">
              <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <h3 className="text-lg font-bold text-slate-800">Verifying Manifest Telematics...</h3>
              <p className="text-xs text-slate-400 mt-1">Cross-referencing dispatch state with database</p>
            </div>
          )}

          {scanState === 'verified' && currentTrip && (
            <div className="max-w-md w-full text-left space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center space-x-3 bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
                <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="font-bold text-emerald-950 text-sm">Manifest Verified Successfully!</h3>
                  <p className="text-xs text-emerald-700">{currentTrip.tripNumber || currentTrip.id} • {currentTrip.source} &rarr; {currentTrip.destination}</p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Assigned Vehicle:</span>
                  <strong className="text-slate-900">{currentTrip.vehicleName} ({currentTrip.vehicleReg})</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Assigned Driver:</span>
                  <strong className="text-slate-900">{currentTrip.driverName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Trip Distance:</span>
                  <strong className="text-slate-900">{currentTrip.distance} km</strong>
                </div>
              </div>

              {scanType === 'checkout' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Final Odometer Reading (km) *
                    </label>
                    <input
                      type="number"
                      value={finalOdometer}
                      onChange={(e) => setFinalOdometer(e.target.value)}
                      placeholder="e.g. 45200"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Actual Fuel Consumed (Liters)
                    </label>
                    <input
                      type="number"
                      value={actualFuelUsed}
                      onChange={(e) => setActualFuelUsed(e.target.value)}
                      placeholder="e.g. 24.5"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                    />
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button
                      onClick={() => setScanState('idle')}
                      className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCheckOutComplete}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition"
                    >
                      Complete Return & Check-Out
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={() => setScanState('idle')}
                    className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs hover:bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCheckInComplete}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md transition"
                  >
                    Confirm Departure Check-In
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Manifest QR Code Generator */}
      {activeTab === 'generator' && (
        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-xs p-6 md:p-8">
          <div className="max-w-md mx-auto text-center">
            <div className="mb-4 text-left">
              <label className="block text-xs font-bold text-slate-700 mb-1 uppercase tracking-wide">
                Select Trip Manifest:
              </label>
              <select
                value={selectedTripId}
                onChange={(e) => setSelectedTripId(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white"
              >
                {allTrips.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.tripNumber || t.id}: {t.source} &rarr; {t.destination} ({t.status})
                  </option>
                ))}
              </select>
            </div>

            {/* Generated QR Card */}
            <div className="bg-slate-50 border-2 border-slate-200 rounded-3xl p-6 shadow-inner mb-6">
              <div className="w-56 h-56 mx-auto bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex items-center justify-center mb-4">
                <div className="grid grid-cols-8 gap-1 w-full h-full">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`rounded-xs ${
                        i % 2 === 0 || i % 7 === 0 || i === 0 || i === 7 || i === 56 || i === 63 
                          ? 'bg-slate-900' 
                          : 'bg-transparent'
                      }`}
                    ></div>
                  ))}
                </div>
              </div>

              <div className="text-left bg-white p-4 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-900 text-sm">
                  {currentTrip?.tripNumber || currentTrip?.id}
                </div>
                <div className="text-slate-600 font-medium">
                  {currentTrip?.source} &rarr; {currentTrip?.destination}
                </div>
                <div className="text-slate-400">
                  Vehicle: <strong>{currentTrip?.vehicleReg}</strong> • Driver: <strong>{currentTrip?.driverName}</strong>
                </div>
              </div>
            </div>

            <button
              onClick={() => showToast("Manifest printed to terminal dispatcher!", "info")}
              className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-sm transition inline-flex items-center space-x-2"
            >
              <Printer className="w-4 h-4" />
              <span>Print Physical Manifest QR</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
