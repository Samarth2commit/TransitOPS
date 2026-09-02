const supabase = require('../config/supabase');

exports.getAllDrivers = async (req, res) => {
  const { data, error } = await supabase.from('drivers').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.getDriver = async (req, res) => {
  const { data, error } = await supabase.from('drivers').select('*').eq('id', req.params.id).single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.createDriver = async (req, res) => {
  const { data, error } = await supabase.from('drivers').insert([req.body]).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
};

exports.updateDriver = async (req, res) => {
  const { data, error } = await supabase.from('drivers').update(req.body).eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
};

exports.deleteDriver = async (req, res) => {
  const { error } = await supabase.from('drivers').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
};
