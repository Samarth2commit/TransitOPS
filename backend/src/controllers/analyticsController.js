const supabase = require('../config/supabase');

exports.getDashboardAnalytics = async (req, res) => {
  try {
    let totalFleet = 0;
    let availableVehicles = 0;
    let inMaintenance = 0;
    let activeTrips = 0;
    let pendingTrips = 0;
    let avgSafetyScore = 0;
    let fuelAnomalies = 0;
    let fleetUtilization = 0;
    let requiresAttention = [];
    let recentActivity = [];
    let fuelEfficiencyTrend = [];
    let costBreakdown = [];

    try {
      const { count: vCount } = await supabase.from('vehicles').select('*', { count: 'exact', head: true });
      if (vCount !== null && vCount !== undefined) totalFleet = vCount;

      const { count: availCount } = await supabase.from('vehicles').select('*', { count: 'exact', head: true }).eq('status', 'Available');
      if (availCount !== null && availCount !== undefined) availableVehicles = availCount;

      const { count: maintCount } = await supabase.from('vehicles').select('*', { count: 'exact', head: true }).eq('status', 'In Shop');
      if (maintCount !== null && maintCount !== undefined) inMaintenance = maintCount;

      const { count: tCount } = await supabase.from('trips').select('*', { count: 'exact', head: true }).in('status', ['On Trip', 'Dispatched']);
      if (tCount !== null && tCount !== undefined) activeTrips = tCount;

      const { count: pCount } = await supabase.from('trips').select('*', { count: 'exact', head: true }).eq('status', 'Draft');
      if (pCount !== null && pCount !== undefined) pendingTrips = pCount;

      const { data: drivers } = await supabase.from('drivers').select('safety_score');
      if (drivers && drivers.length > 0) {
        const totalScore = drivers.reduce((acc, curr) => acc + (curr.safety_score || 0), 0);
        avgSafetyScore = Math.round(totalScore / drivers.length);
      }

      const { count: fCount } = await supabase.from('fuel_logs').select('*', { count: 'exact', head: true }).in('severity', ['High Risk', 'Suspicious']);
      if (fCount !== null && fCount !== undefined) fuelAnomalies = fCount;

      if (totalFleet > 0) {
        fleetUtilization = Math.round(((totalFleet - availableVehicles) / totalFleet) * 100);
      }
    } catch (dbErr) {
      console.warn('Analytics Supabase Query Warning:', dbErr.message);
    }

    res.json({
      success: true,
      kpis: {
        totalFleet,
        availableVehicles,
        inMaintenance,
        activeTrips,
        pendingTrips,
        avgSafetyScore,
        fuelAnomalies,
        fleetUtilization
      },
      operationsIntelligence: {
        fuelAnomalies,
        fuelRiskLevel: fuelAnomalies > 0 ? 'HIGH RISK' : 'LOW RISK',
        dispatchMatchScore: totalFleet > 0 ? 'Optimal' : 'No Data',
        highRiskAssets: fuelAnomalies,
        status: fuelAnomalies > 0 ? 'REVIEW REQUIRED' : 'NORMAL OPERATIONAL'
      },
      requiresAttention,
      recentActivity,
      charts: {
        fuelEfficiencyTrend,
        costBreakdown
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

