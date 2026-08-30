import { useState } from 'react';
import { QrCode, ScanLine, CheckCircle, RefreshCcw } from 'lucide-react';

export default function QRScanner() {
  const [activeTab, setActiveTab] = useState('scanner');
  const [scanStatus, setScanStatus] = useState('idle'); // idle, scanning, success
  const [odometer, setOdometer] = useState('');

  const handleSimulateScan = () => {
    setScanStatus('scanning');
    setTimeout(() => {
      setScanStatus('success');
    }, 1500);
  };

  const resetScanner = () => {
    setScanStatus('idle');
    setOdometer('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center">
          <QrCode className="w-6 h-6 mr-3 text-emerald-500" /> QR Check-In / Check-Out
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-200 p-1 rounded-xl w-full max-w-sm">
        <button
          onClick={() => setActiveTab('scanner')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
            activeTab === 'scanner' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ScanLine className="w-4 h-4 inline mr-2" /> Scanner Mode
        </button>
        <button
          onClick={() => setActiveTab('generator')}
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
            activeTab === 'generator' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <QrCode className="w-4 h-4 inline mr-2" /> Generate QR
        </button>
      </div>

      <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden min-h-[500px]">
        {activeTab === 'scanner' ? (
          <div className="p-8 flex flex-col items-center justify-center h-full text-center">
            {scanStatus === 'idle' && (
              <>
                <div className="w-64 h-64 border-2 border-dashed border-slate-300 rounded-xl mb-6 relative flex items-center justify-center bg-slate-50">
                  <ScanLine className="w-16 h-16 text-slate-400" />
                  <div className="absolute inset-0 border-4 border-emerald-500/0 hover:border-emerald-500/30 transition-all rounded-xl cursor-pointer" onClick={handleSimulateScan}></div>
                </div>
                <h2 className="text-xl font-bold text-slate-700 mb-2">Scan Trip QR</h2>
                <p className="text-slate-500 max-w-sm mb-6">Hold your device camera up to the physical QR code on the vehicle manifest to complete the trip.</p>
                <button 
                  onClick={handleSimulateScan}
                  className="bg-slate-900 text-white px-6 py-3 rounded-xl font-medium shadow-sm hover:bg-slate-800 transition"
                >
                  Simulate QR Scan (Demo Mode)
                </button>
              </>
            )}

            {scanStatus === 'scanning' && (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                <h2 className="text-xl font-bold text-slate-700">Verifying Trip...</h2>
              </div>
            )}

            {scanStatus === 'success' && (
              <div className="flex flex-col items-center w-full max-w-md animate-in fade-in zoom-in duration-300">
                <CheckCircle className="w-20 h-20 text-emerald-500 mb-4" />
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Trip Verified!</h2>
                <p className="text-slate-500 mb-6">Trip ID: 9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d (Mumbai &rarr; Delhi)</p>
                
                <div className="w-full bg-slate-50 p-6 rounded-xl border border-slate-200 mb-6 text-left space-y-4">
                  <label className="block text-sm font-medium text-slate-700">Final Odometer Reading (km)</label>
                  <input 
                    type="number" 
                    value={odometer}
                    onChange={(e) => setOdometer(e.target.value)}
                    placeholder="e.g. 45200" 
                    className="w-full border border-slate-300 rounded-lg p-3 text-lg" 
                  />
                </div>

                <div className="flex w-full space-x-4">
                  <button onClick={resetScanner} className="flex-1 py-3 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl font-medium transition">
                     Cancel
                  </button>
                  <button 
                     onClick={() => alert(`Trip Completed! Vehicle Odometer updated to ${odometer}km. Status restored to Available.`)} 
                     className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium shadow-sm transition"
                  >
                     Complete Trip
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 flex flex-col items-center justify-center h-full text-center">
             <div className="w-64 h-64 bg-white border border-slate-200 shadow-sm rounded-xl p-4 mb-6 flex items-center justify-center">
                {/* Simulated QR Code using CSS grid for a cool hackathon look */}
                <div className="grid grid-cols-6 gap-1 w-full h-full opacity-80">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div key={i} className={`bg-slate-900 rounded-sm ${Math.random() > 0.4 ? 'opacity-100' : 'opacity-0'}`}></div>
                  ))}
                </div>
             </div>
             <h2 className="text-xl font-bold text-slate-800 mb-2">Manifest QR Code</h2>
             <p className="text-slate-500 max-w-sm mb-6">Trip: Mumbai &rarr; Delhi <br/> Vehicle: TX-12-AB-3456</p>
             <button className="bg-slate-900 text-white px-6 py-3 rounded-xl font-medium shadow-sm flex items-center hover:bg-slate-800 transition">
                <RefreshCcw className="w-4 h-4 mr-2" /> Generate New
             </button>
          </div>
        )}
      </div>
    </div>
  );
}
