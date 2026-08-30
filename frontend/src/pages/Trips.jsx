import { useState, useEffect } from 'react';
import { Map, Bot, Navigation, CheckCircle2 } from 'lucide-react';

export default function Trips() {
  const [trips, setTrips] = useState([
    { id: '1', source: 'Mumbai', destination: 'Delhi', status: 'On Trip', driver: 'Jane Smith', vehicle: 'MH-04-XY-9876' }
  ]);
  const [showDispatch, setShowDispatch] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [recommendation, setRecommendation] = useState(null);

  const handleSmartDispatch = () => {
    setAiLoading(true);
    // Simulating API call to Mistral AI endpoint
    setTimeout(() => {
      setRecommendation({
        vehicle: 'TX-12-AB-3456 (Volvo FH16)',
        driver: 'John Doe (Score: 98/100)',
        score: 92,
        reason: 'Optimal match. Vehicle capacity perfectly handles 18,000kg cargo without excessive fuel waste. Driver John Doe has a pristine safety record for long-haul trips.'
      });
      setAiLoading(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center">
          <Map className="w-6 h-6 mr-3 text-purple-500" /> Trip Management
        </h1>
        <button 
          onClick={() => setShowDispatch(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium flex items-center shadow-sm transition"
        >
          <Navigation className="w-4 h-4 mr-2" /> New Trip
        </button>
      </div>

      {showDispatch && (
        <div className="bg-white border border-purple-200 shadow-lg rounded-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
             <h2 className="text-xl font-bold text-slate-800">Create & Dispatch Trip</h2>
             <button onClick={() => setShowDispatch(false)} className="text-slate-400 hover:text-slate-600">Close</button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <input type="text" placeholder="Source (e.g. Mumbai)" className="w-full border border-slate-200 rounded-lg p-3" />
              <input type="text" placeholder="Destination (e.g. Delhi)" className="w-full border border-slate-200 rounded-lg p-3" />
              <input type="number" placeholder="Cargo Weight (kg)" className="w-full border border-slate-200 rounded-lg p-3" />
              <button 
                onClick={handleSmartDispatch}
                disabled={aiLoading}
                className="w-full bg-slate-900 text-white py-3 rounded-lg font-semibold flex items-center justify-center hover:bg-slate-800 transition disabled:opacity-50"
              >
                <Bot className="w-5 h-5 mr-2" /> {aiLoading ? 'Analyzing...' : 'Get AI Recommendation'}
              </button>
            </div>

            {recommendation && (
              <div className="bg-purple-50 border border-purple-100 rounded-xl p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Bot className="w-24 h-24" />
                </div>
                <div className="flex items-center space-x-2 text-purple-700 font-bold mb-4">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Mistral AI Recommendation</span>
                </div>
                
                <div className="space-y-3 relative z-10">
                  <div>
                    <p className="text-xs text-purple-500 font-semibold uppercase tracking-wider">Recommended Vehicle</p>
                    <p className="font-medium text-slate-800">{recommendation.vehicle}</p>
                  </div>
                  <div>
                    <p className="text-xs text-purple-500 font-semibold uppercase tracking-wider">Recommended Driver</p>
                    <p className="font-medium text-slate-800">{recommendation.driver}</p>
                  </div>
                  <div className="pt-3 border-t border-purple-200/50">
                    <p className="text-sm text-slate-700 italic">"{recommendation.reason}"</p>
                  </div>
                  <button className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-medium transition shadow-sm">
                    Accept & Dispatch
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trips Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
              <th className="px-6 py-4 font-medium">Route</th>
              <th className="px-6 py-4 font-medium">Driver</th>
              <th className="px-6 py-4 font-medium">Vehicle</th>
              <th className="px-6 py-4 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {trips.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/50 transition">
                <td className="px-6 py-4 font-medium text-slate-700">{t.source} &rarr; {t.destination}</td>
                <td className="px-6 py-4 text-slate-600">{t.driver}</td>
                <td className="px-6 py-4 text-slate-600">{t.vehicle}</td>
                <td className="px-6 py-4">
                   <span className="px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-medium">
                     {t.status}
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
