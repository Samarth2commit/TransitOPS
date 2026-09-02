const supabase = require('../config/supabase');
const { analyzeFuelLog } = require('../intelligence/fuelFraudService');
const { sendSMS } = require('../services/notificationService');

exports.getAllFuelLogs = async (req, res) => {
  const { data, error } = await supabase.from('fuel_logs').select('*, vehicles(*)').order('date', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.createFuelLog = async (req, res) => {
  const { data, error } = await supabase.from('fuel_logs').insert([req.body]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  
  // Trigger AI Fuel Fraud Detection (Phase 4)
  const analysis = await analyzeFuelLog(data, { avg_efficiency: '3.5 km/L' });
  
  // Trigger SMS for High Risk (Phase 5)
  if (analysis.severity === 'High Risk') {
    const alertMsg = `TransitOps Alert: High Risk Fuel Anomaly detected for Vehicle ${data.vehicle_id}. Cost: ${data.cost}, AI Reason: ${analysis.reason}`;
    // Hardcoding fleet manager phone or from env for demo
    await sendSMS(process.env.FLEET_MANAGER_PHONE || '+1234567890', alertMsg);
  }
  
  res.status(201).json({ log: data, ai_analysis: analysis });
};
