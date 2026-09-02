const supabase = require('../config/supabase');

exports.getAllMaintenance = async (req, res) => {
  const { data, error } = await supabase.from('maintenance_logs').select('*, vehicles(*)').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.createMaintenance = async (req, res) => {
  const { vehicle_id } = req.body;

  try {
    const { data: vehicle } = await supabase.from('vehicles').select('status').eq('id', vehicle_id).single();
    if (vehicle.status === 'On Trip') {
      return res.status(400).json({ error: 'Cannot perform maintenance while vehicle is on a trip' });
    }

    // Set vehicle to In Shop
    await supabase.from('vehicles').update({ status: 'In Shop' }).eq('id', vehicle_id);

    const { data, error } = await supabase.from('maintenance_logs').insert([req.body]).select().single();
    if (error) throw error;
    
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.completeMaintenance = async (req, res) => {
  const { id } = req.params;
  const { cost } = req.body;

  try {
    const { data: log } = await supabase.from('maintenance_logs').select('*').eq('id', id).single();
    if (!log) return res.status(404).json({ error: 'Log not found' });

    // Complete Maintenance
    await supabase.from('maintenance_logs')
      .update({ status: 'Completed', cost, completed_at: new Date() })
      .eq('id', id);

    // Restore vehicle to Available
    await supabase.from('vehicles').update({ status: 'Available' }).eq('id', log.vehicle_id);

    res.json({ message: 'Maintenance completed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
