import React, { useState } from 'react';
import { 
  BellRing, 
  MessageSquare, 
  Send, 
  ShieldAlert, 
  Smartphone, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Sparkles
} from 'lucide-react';
import { useFleet } from '../context/FleetContext';

export default function AlertsPage() {
  const { notifications, showToast } = useFleet();

  const [channelFilter, setChannelFilter] = useState('All');
  const [testForm, setTestForm] = useState({
    recipient: 'Safety Officer',
    channel: 'SMS',
    message: 'Alert: Driver license validity verification required for incoming dispatch.'
  });

  const filteredNotifs = notifications.filter(n => {
    if (channelFilter === 'All') return true;
    return n.channel === channelFilter || n.recipient === channelFilter;
  });

  const handleSendTest = (e) => {
    e.preventDefault();
    showToast(`Test ${testForm.channel} Alert simulated to ${testForm.recipient}!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center tracking-tight">
            <BellRing className="w-7 h-7 mr-3 text-red-600" /> Operational Alerts & Twilio Matrix
          </h1>
          <p className="text-sm text-slate-500 mt-1">Multi-channel SMS/WhatsApp notification dispatch matrix for safety officers, drivers, and financial analysts.</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-3 rounded-2xl shadow-xs border border-slate-200/80 flex items-center space-x-2 overflow-x-auto">
        {['All', 'SMS', 'WhatsApp', 'Safety Officer', 'Financial Analyst', 'Driver'].map((f) => (
          <button
            key={f}
            onClick={() => setChannelFilter(f)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
              channelFilter === f
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alerts Feed */}
        <div className="lg:col-span-2 space-y-4">
          {filteredNotifs.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center text-slate-400 border border-slate-200">
              No alert logs found for this filter.
            </div>
          ) : (
            filteredNotifs.map((n) => (
              <div 
                key={n.id} 
                className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200/80 hover:shadow-md transition flex items-start space-x-4"
              >
                <div className={`p-3 rounded-2xl shrink-0 ${
                  n.severity === 'danger' ? 'bg-red-50 text-red-600' :
                  n.severity === 'warning' ? 'bg-amber-50 text-amber-600' :
                  'bg-blue-50 text-blue-600'
                }`}>
                  {n.channel === 'WhatsApp' ? (
                    <MessageSquare className="w-5 h-5" />
                  ) : (
                    <Smartphone className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        n.channel === 'WhatsApp' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {n.channel}
                      </span>
                      <span className="text-xs font-bold text-slate-800">To: {n.recipient}</span>
                    </div>
                    <span className="text-xs text-slate-400 font-medium flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> {n.time || 'Recent'}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 font-medium mt-1 leading-relaxed">
                    {n.message}
                  </p>

                  <div className="mt-3 flex items-center space-x-4 text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                    <span className="flex items-center text-emerald-600 font-semibold">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Delivered via Twilio Gateway
                    </span>
                    <span>Status: Dispatched</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Live SMS / WhatsApp Simulator Console */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl h-fit border border-slate-800">
          <div className="flex items-center space-x-2 text-blue-400 font-bold mb-4">
            <Smartphone className="w-5 h-5" />
            <span>Twilio Alert Dispatcher</span>
          </div>

          <p className="text-xs text-slate-400 mb-6 leading-relaxed">
            Test sending ad-hoc operational dispatches and emergency safety alerts directly to driver or analyst channels.
          </p>

          <form onSubmit={handleSendTest} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-300 mb-1">Target Recipient</label>
              <select
                value={testForm.recipient}
                onChange={(e) => setTestForm({ ...testForm, recipient: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Safety Officer">Safety Officer (Compliance Alerts)</option>
                <option value="Financial Analyst">Financial Analyst (Fuel Fraud Alerts)</option>
                <option value="Driver">Driver (Trip Dispatch Orders)</option>
                <option value="Fleet Manager">Fleet Manager (Maintenance Milestones)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Channel Gateway</label>
              <select
                value={testForm.channel}
                onChange={(e) => setTestForm({ ...testForm, channel: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              >
                <option value="SMS">Twilio SMS</option>
                <option value="WhatsApp">Twilio WhatsApp Sandbox</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-300 mb-1">Message Content</label>
              <textarea
                rows="3"
                value={testForm.message}
                onChange={(e) => setTestForm({ ...testForm, message: e.target.value })}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500"
              ></textarea>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold shadow-md transition flex items-center justify-center space-x-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Simulate Trigger Alert</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
