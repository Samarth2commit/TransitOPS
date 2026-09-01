const supabase = require('../config/supabase');

exports.checkIn = async (req, res) => {
  const { tripId, vehicleId, driverId, location } = req.body;
  try {
    const timestamp = new Date().toISOString();
    
    // Update Trip to 'On Trip'
    if (tripId) {
      await supabase.from('trips').update({ status: 'On Trip' }).eq('id', tripId);
    }
    
    // Update Vehicle to 'On Trip'
    if (vehicleId) {
      await supabase.from('vehicles').update({ status: 'On Trip' }).eq('id', vehicleId);
    }
    
    // Update Driver to 'On Trip'
    if (driverId) {
      await supabase.from('drivers').update({ status: 'On Trip' }).eq('id', driverId);
    }

    res.json({
      success: true,
      event: 'CHECK_IN',
      tripId,
      vehicleId,
      driverId,
      status: 'On Trip',
      timestamp: timestamp,
      location: location || 'Pune Depot Gate 1',
      message: 'Vehicle & Driver checked in successfully. Trip is now active.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.checkOut = async (req, res) => {
  const { tripId, vehicleId, driverId, endOdometer, actualFuelUsed, location } = req.body;
  try {
    const timestamp = new Date().toISOString();

    // Update Trip to 'Completed'
    if (tripId) {
      await supabase.from('trips').update({
        status: 'Completed',
        end_odometer: endOdometer,
        completed_at: timestamp
      }).eq('id', tripId);
    }

    // Restore Vehicle to 'Available' and update odometer
    if (vehicleId) {
      await supabase.from('vehicles').update({
        status: 'Available',
        odometer: endOdometer
      }).eq('id', vehicleId);
    }

    // Restore Driver to 'Available'
    if (driverId) {
      await supabase.from('drivers').update({
        status: 'Available'
      }).eq('id', driverId);
    }

    res.json({
      success: true,
      event: 'CHECK_OUT',
      tripId,
      vehicleId,
      driverId,
      status: 'Available',
      endOdometer,
      actualFuelUsed,
      timestamp: timestamp,
      location: location || 'Nashik Logistics Hub',
      message: 'Vehicle checked out and returned to Available pool. Trip marked Completed.'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
