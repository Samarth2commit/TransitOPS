const supabase = require('../config/supabase');

// Mock in-memory store fallback for demo resiliency
let mockExpenses = [
  { id: '1', vehicle_id: '1', category: 'Fuel', amount: 4500, description: '450L Diesel refill', date: new Date().toISOString() },
  { id: '2', vehicle_id: '2', category: 'Toll', amount: 850, description: 'Expressway toll charge', date: new Date(Date.now() - 86400000).toISOString() },
  { id: '3', vehicle_id: '3', category: 'Maintenance', amount: 3200, description: 'Brake pads replacement', date: new Date(Date.now() - 172800000).toISOString() },
  { id: '4', vehicle_id: '1', category: 'Driver Allowance', amount: 1500, description: 'Overnight transit stipend', date: new Date(Date.now() - 259200000).toISOString() },
];

exports.getAllExpenses = async (req, res) => {
  try {
    const { data, error } = await supabase.from('expenses').select('*, vehicles(*)').order('date', { ascending: false });
    if (error || !data || data.length === 0) {
      return res.json(mockExpenses);
    }
    res.json(data);
  } catch (err) {
    res.json(mockExpenses);
  }
};

exports.createExpense = async (req, res) => {
  try {
    const newExpense = {
      id: req.body.id || `exp-${Date.now()}`,
      vehicle_id: req.body.vehicle_id || null,
      trip_id: req.body.trip_id || null,
      category: req.body.category || 'Other',
      amount: Number(req.body.amount) || 0,
      description: req.body.description || '',
      date: req.body.date || new Date().toISOString()
    };

    const { data, error } = await supabase.from('expenses').insert([newExpense]).select().single();
    if (error) {
      mockExpenses.unshift(newExpense);
      return res.status(201).json(newExpense);
    }
    mockExpenses.unshift(data);
    res.status(201).json(data);
  } catch (error) {
    const fallback = { id: `exp-${Date.now()}`, ...req.body, date: new Date().toISOString() };
    mockExpenses.unshift(fallback);
    res.status(201).json(fallback);
  }
};
