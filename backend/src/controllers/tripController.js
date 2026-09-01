const supabase = require('../config/supabase');
const { sendSMS } = require('../services/notificationService');

exports.getAllTrips = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('trips')
      .select('*, vehicles(*), drivers(*)')
      .order('created_at', { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createTrip = async (req, res) => {
  try {
    const { data, error } = await supabase.from('trips').insert([req.body]).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.dispatchTrip = async (req, res) => {
  const { tripId } = req.params;
  
  try {
    // 1. Fetch Trip, Vehicle, and Driver
    const { data: trip } = await supabase.from('trips').select('*').eq('id', tripId).single();
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    
    if (trip.status !== 'Draft') {
        return res.status(400).json({ error: 'Only Draft trips can be dispatched' });
    }

    const { data: vehicle } = await supabase.from('vehicles').select('*').eq('id', trip.vehicle_id).single();
    const { data: driver } = await supabase.from('drivers').select('*').eq('id', trip.driver_id).single();

    if (!vehicle || !driver) return res.status(400).json({ error: 'Vehicle or driver missing' });

    // 2. Business Rules Validation (PDF 9.1)
    if (trip.cargo_weight > vehicle.max_load_capacity) {
      return res.status(400).json({ error: 'Cargo exceeds vehicle capacity' });
    }
    if (vehicle.status !== 'Available' && vehicle.status !== 'AVAILABLE') {
      return res.status(400).json({ error: `Vehicle is currently ${vehicle.status}` });
    }
    if (driver.status !== 'Available' && driver.status !== 'AVAILABLE') {
      return res.status(400).json({ error: `Driver is currently ${driver.status}` });
    }
    
    const expiry = new Date(driver.expiry_date);
    if (expiry < new Date()) {
      return res.status(400).json({ error: 'Driver license has expired' });
    }

    // 3. Perform Dispatch Updates
    await supabase.from('trips').update({ status: 'Dispatched', dispatched_at: new Date() }).eq('id', tripId);
    await supabase.from('vehicles').update({ status: 'On Trip' }).eq('id', vehicle.id);
    await supabase.from('drivers').update({ status: 'On Trip' }).eq('id', driver.id);

    // 4. Trigger Twilio SMS Notification (PDF Phase 5)
    const smsMsg = `TransitOps Alert: You have been dispatched for trip from ${trip.source} to ${trip.destination} with vehicle ${vehicle.registration_number}. Prepare for departure.`;
    await sendSMS(driver.phone || '+1234567890', smsMsg);

    res.json({ message: 'Trip dispatched successfully', status: 'Dispatched' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.completeTrip = async (req, res) => {
  const { tripId } = req.params;
  const { end_odometer } = req.body;

  try {
    const { data: trip } = await supabase.from('trips').select('*').eq('id', tripId).single();
    if (!trip || (trip.status !== 'On Trip' && trip.status !== 'Dispatched')) {
       return res.status(400).json({ error: 'Invalid trip state for completion' });
    }

    // Restore statuses
    await supabase.from('vehicles').update({ status: 'Available', odometer: end_odometer || trip.start_odometer }).eq('id', trip.vehicle_id);
    await supabase.from('drivers').update({ status: 'Available' }).eq('id', trip.driver_id);
    
    // Complete trip
    await supabase.from('trips').update({ status: 'Completed', end_odometer, completed_at: new Date() }).eq('id', tripId);

    res.json({ message: 'Trip completed successfully', status: 'Completed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.cancelTrip = async (req, res) => {
  const { tripId } = req.params;

  try {
    const { data: trip } = await supabase.from('trips').select('*').eq('id', tripId).single();
    if (!trip) return res.status(404).json({ error: 'Trip not found' });

    // Restore vehicle and driver to Available if they were on trip
    if (trip.vehicle_id) {
      await supabase.from('vehicles').update({ status: 'Available' }).eq('id', trip.vehicle_id);
    }
    if (trip.driver_id) {
      await supabase.from('drivers').update({ status: 'Available' }).eq('id', trip.driver_id);
    }

    const { data: updatedTrip, error } = await supabase
      .from('trips')
      .update({ status: 'Cancelled' })
      .eq('id', tripId)
      .select()
      .single();

    if (error) throw error;
    res.json({ message: 'Trip cancelled successfully', trip: updatedTrip });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
