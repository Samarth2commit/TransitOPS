const supabase = require('../config/supabase');
const { recommendDispatch } = require('../intelligence/dispatchService');

exports.getRecommendation = async (req, res) => {
  try {
    const tripDetails = req.body; // { cargo_weight, distance }
    
    // Fetch available vehicles
    const { data: vehicles } = await supabase.from('vehicles').select('*').eq('status', 'Available');
    
    // Fetch available drivers
    const { data: drivers } = await supabase.from('drivers').select('*').eq('status', 'Available');
    
    if (!vehicles.length || !drivers.length) {
       return res.status(400).json({ error: 'Not enough available vehicles or drivers' });
    }

    const recommendation = await recommendDispatch(tripDetails, vehicles, drivers);
    
    res.json(recommendation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
