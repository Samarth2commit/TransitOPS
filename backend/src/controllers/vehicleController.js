const supabase = require('../config/supabase');

exports.getAllVehicles = async (req, res) => {
  const { data, error } = await supabase.from('vehicles').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.getVehicle = async (req, res) => {
  const { data, error } = await supabase.from('vehicles').select('*').eq('id', req.params.id).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.createVehicle = async (req, res) => {
  const { data, error } = await supabase.from('vehicles').insert([req.body]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
};

exports.updateVehicle = async (req, res) => {
  const { data, error } = await supabase.from('vehicles').update(req.body).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.deleteVehicle = async (req, res) => {
  const { error } = await supabase.from('vehicles').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
};
