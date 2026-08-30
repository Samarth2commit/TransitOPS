const supabase = require('../config/supabase');

exports.getDashboardAnalytics = async (req, res) => {
  try {
    // In a real app we'd do complex aggregations via SQL views, 
    // but for the hackathon we can do simple queries
    
    const { count: totalVehicles } = await supabase.from('vehicles').select('*', { count: 'exact', head: true });
    const { count: activeTrips } = await supabase.from('trips').select('*', { count: 'exact', head: true }).eq('status', 'On Trip');
    const { data: drivers } = await supabase.from('drivers').select('safety_score');
    
    // Calculate average safety score
    let avgSafetyScore = 100;
    if (drivers && drivers.length > 0) {
      const totalScore = drivers.reduce((acc, curr) => acc + curr.safety_score, 0);
      avgSafetyScore = Math.round(totalScore / drivers.length);
    }

    res.json({
      kpis: {
        totalFleet: totalVehicles || 0,
        activeTrips: activeTrips || 0,
        avgSafetyScore: avgSafetyScore,
        fuelAnomalies: 1 // Mocking the anomaly count for the demo
      },
      recentActivity: [
        { id: 1, action: "Trip Dispatched", detail: "Mumbai to Delhi (TX-12)", time: "10 mins ago" },
        { id: 2, action: "Fuel Logged", detail: "450L for MH-12 (Flagged: High Risk)", time: "1 hr ago" },
        { id: 3, action: "Maintenance Completed", detail: "Brake check for DL-01", time: "3 hrs ago" }
      ]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
