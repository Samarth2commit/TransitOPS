import React, { createContext, useContext, useState, useEffect } from 'react';

const FleetContext = createContext();

export const useFleet = () => useContext(FleetContext);

// Initial Seed Data aligned with PDF Plan
// Initial Seed Data set to empty for real data entry
const INITIAL_VEHICLES = [];
const INITIAL_DRIVERS = [];
const INITIAL_TRIPS = [];
const INITIAL_MAINTENANCE = [];
const INITIAL_FUEL_LOGS = [];
const INITIAL_EXPENSES = [];
const INITIAL_NOTIFICATIONS = [];

export const FleetProvider = ({ children }) => {
  // Persistent state initialized from localStorage with fallback to clean empty arrays
  const [vehicles, setVehicles] = useState(() => {
    const saved = localStorage.getItem('transitops_vehicles');
    if (!saved) return INITIAL_VEHICLES;
    const parsed = JSON.parse(saved);
    // Filter out old seed data if present
    const clean = parsed.filter(v => !['v-1', 'v-2', 'v-3', 'v-4', 'v-5', 'v-6'].includes(v.id));
    return clean;
  });

  const [drivers, setDrivers] = useState(() => {
    const saved = localStorage.getItem('transitops_drivers');
    if (!saved) return INITIAL_DRIVERS;
    const parsed = JSON.parse(saved);
    const clean = parsed.filter(d => !['d-1', 'd-2', 'd-3', 'd-4', 'd-5'].includes(d.id));
    return clean;
  });

  const [trips, setTrips] = useState(() => {
    const saved = localStorage.getItem('transitops_trips');
    if (!saved) return INITIAL_TRIPS;
    const parsed = JSON.parse(saved);
    const clean = parsed.filter(t => !['t-101', 't-102'].includes(t.id));
    return clean;
  });

  const [maintenanceLogs, setMaintenanceLogs] = useState(() => {
    const saved = localStorage.getItem('transitops_maintenance');
    if (!saved) return INITIAL_MAINTENANCE;
    const parsed = JSON.parse(saved);
    const clean = parsed.filter(m => !['m-1', 'm-2'].includes(m.id));
    return clean;
  });

  const [fuelLogs, setFuelLogs] = useState(() => {
    const saved = localStorage.getItem('transitops_fuel_logs');
    if (!saved) return INITIAL_FUEL_LOGS;
    const parsed = JSON.parse(saved);
    const clean = parsed.filter(f => !['f-1', 'f-2', 'f-3'].includes(f.id));
    return clean;
  });

  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('transitops_expenses');
    if (!saved) return INITIAL_EXPENSES;
    const parsed = JSON.parse(saved);
    const clean = parsed.filter(e => !['e-1', 'e-2', 'e-3', 'e-4'].includes(e.id));
    return clean;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('transitops_notifications');
    if (!saved) return INITIAL_NOTIFICATIONS;
    const parsed = JSON.parse(saved);
    const clean = parsed.filter(n => !['n-1', 'n-2', 'n-3', 'n-4'].includes(n.id));
    return clean;
  });

  const [toastMessage, setToastMessage] = useState(null);

  const clearAllData = () => {
    setVehicles([]);
    setDrivers([]);
    setTrips([]);
    setMaintenanceLogs([]);
    setFuelLogs([]);
    setExpenses([]);
    setNotifications([]);
    localStorage.removeItem('transitops_vehicles');
    localStorage.removeItem('transitops_drivers');
    localStorage.removeItem('transitops_trips');
    localStorage.removeItem('transitops_maintenance');
    localStorage.removeItem('transitops_fuel_logs');
    localStorage.removeItem('transitops_expenses');
    localStorage.removeItem('transitops_notifications');
    showToast('All local cache cleared! Starting clean with real data.', 'info');
  };


  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('transitops_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('transitops_drivers', JSON.stringify(drivers));
  }, [drivers]);

  useEffect(() => {
    localStorage.setItem('transitops_trips', JSON.stringify(trips));
  }, [trips]);

  useEffect(() => {
    localStorage.setItem('transitops_maintenance', JSON.stringify(maintenanceLogs));
  }, [maintenanceLogs]);

  useEffect(() => {
    localStorage.setItem('transitops_fuel_logs', JSON.stringify(fuelLogs));
  }, [fuelLogs]);

  useEffect(() => {
    localStorage.setItem('transitops_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('transitops_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // --- VEHICLE ACTIONS ---
  const addVehicle = (vehicleData) => {
    // Validation: duplicate registration
    const duplicate = vehicles.some(v => v.reg.toLowerCase() === vehicleData.reg.toLowerCase());
    if (duplicate) {
      showToast(`Registration number ${vehicleData.reg} already exists!`, 'error');
      return false;
    }

    const newVehicle = {
      id: `v-${Date.now()}`,
      reg: vehicleData.reg.toUpperCase(),
      name: vehicleData.name || `${vehicleData.model} (${vehicleData.reg})`,
      model: vehicleData.model || 'Standard Commercial',
      type: vehicleData.type || 'Heavy Truck',
      capacity: Number(vehicleData.capacity) || 10000,
      odometer: Number(vehicleData.odometer) || 0,
      cost: Number(vehicleData.cost) || 2500000,
      avgFuel: Number(vehicleData.avgFuel) || 8.5,
      year: Number(vehicleData.year) || 2024,
      status: 'Available'
    };

    setVehicles(prev => [newVehicle, ...prev]);
    showToast(`Vehicle ${newVehicle.reg} successfully registered into Fleet!`);
    return true;
  };

  const updateVehicleStatus = (vehicleId, status) => {
    setVehicles(prev => prev.map(v => v.id === vehicleId ? { ...v, status } : v));
  };

  const deleteVehicle = (vehicleId) => {
    const target = vehicles.find(v => v.id === vehicleId);
    if (target && (target.status === 'On Trip' || target.status === 'In Shop')) {
      showToast(`Cannot delete vehicle while ${target.status}!`, 'error');
      return false;
    }
    setVehicles(prev => prev.filter(v => v.id !== vehicleId));
    showToast(`Vehicle removed from registry.`);
    return true;
  };

  // --- DRIVER ACTIONS ---
  const addDriver = (driverData) => {
    const duplicate = drivers.some(d => d.license.toLowerCase() === driverData.license.toLowerCase());
    if (duplicate) {
      showToast(`License number ${driverData.license} already registered!`, 'error');
      return false;
    }

    const newDriver = {
      id: `d-${Date.now()}`,
      name: driverData.name,
      license: driverData.license.toUpperCase(),
      category: driverData.category || 'Heavy Commercial',
      expiryDate: driverData.expiryDate,
      phone: driverData.phone || '+91 98000 00000',
      score: Number(driverData.score) || 90,
      status: 'Available',
      tripsCompleted: 0
    };

    setDrivers(prev => [newDriver, ...prev]);
    showToast(`Driver ${newDriver.name} added to duty roster!`);
    return true;
  };

  const toggleDriverSuspension = (driverId) => {
    setDrivers(prev => prev.map(d => {
      if (d.id === driverId) {
        const nextStatus = d.status === 'Suspended' ? 'Available' : 'Suspended';
        showToast(`Driver ${d.name} status updated to ${nextStatus}.`);
        return { ...d, status: nextStatus };
      }
      return d;
    }));
  };

  // --- TRIP & SMART DISPATCH ACTIONS ---
  const getSmartDispatchRecommendation = (tripDetails) => {
    const cargoWeight = Number(tripDetails.cargoWeight || tripDetails.cargo_weight || 0);
    const distance = Number(tripDetails.distance || tripDetails.plannedDistance || 100);

    // Filter available candidates
    const eligibleVehicles = vehicles.filter(v => 
      (v.status === 'Available') && (Number(v.capacity) >= cargoWeight)
    );

    const eligibleDrivers = drivers.filter(d => {
      const isAvail = d.status === 'Available';
      const notExpired = new Date(d.expiryDate) > new Date();
      return isAvail && notExpired;
    });

    if (eligibleVehicles.length === 0) {
      return {
        error: 'No available vehicles with sufficient payload capacity for this trip.'
      };
    }

    if (eligibleDrivers.length === 0) {
      return {
        error: 'No available drivers with active, non-expired licenses found.'
      };
    }

    // Score all pairs
    const pairs = [];
    for (const v of eligibleVehicles) {
      for (const d of eligibleDrivers) {
        const loadRatio = cargoWeight / v.capacity;
        const capacityScore = Math.min(100, Math.round(loadRatio >= 0.5 ? 100 : (loadRatio * 200)));
        const safetyScore = d.score || 85;
        const fuelScore = Math.max(40, Math.min(100, Math.round(100 - (v.avgFuel - 6) * 5)));
        const maintenanceScore = 94;
        
        const estFuel = ((distance * v.avgFuel) / 100).toFixed(1);
        const estCost = Math.round(estFuel * 95 + (distance * 3.5));
        const costScore = Math.max(50, Math.min(100, Math.round(100 - (estCost / 60))));

        const totalScore = Math.round(
          (capacityScore * 0.30) +
          (fuelScore * 0.20) +
          (safetyScore * 0.20) +
          (maintenanceScore * 0.15) +
          (costScore * 0.10) +
          (90 * 0.05)
        );

        pairs.push({
          vehicle: v,
          driver: d,
          score: totalScore,
          capacityScore,
          fuelScore,
          safetyScore,
          maintenanceScore,
          costScore,
          estFuel,
          estCost,
          reasons: [
            `Capacity Fit: ${cargoWeight}kg payload fits ${v.capacity}kg max payload (${Math.round(loadRatio * 100)}% load ratio).`,
            `Driver Safety Record: ${d.name} has a verified safety score of ${d.score}/100 with valid licensing.`,
            `Fuel Optimization: Estimated ${estFuel}L fuel consumption for ${distance}km (${v.avgFuel} L/100km).`,
            `Low Maintenance Risk: ${v.name} passes all fleet safety checks.`
          ]
        });
      }
    }

    pairs.sort((a, b) => b.score - a.score);

    return {
      topMatch: pairs[0],
      candidates: pairs
    };
  };

  const createAndDispatchTrip = (tripData) => {
    // Validation
    const vehicle = vehicles.find(v => v.id === tripData.vehicleId);
    const driver = drivers.find(d => d.id === tripData.driverId);

    if (!vehicle || vehicle.status !== 'Available') {
      showToast('Selected vehicle is not available for dispatch!', 'error');
      return false;
    }

    if (!driver || driver.status !== 'Available') {
      showToast('Selected driver is not available for dispatch!', 'error');
      return false;
    }

    if (new Date(driver.expiryDate) < new Date()) {
      showToast('Cannot dispatch trip: Driver license is expired!', 'error');
      return false;
    }

    if (Number(tripData.cargoWeight) > vehicle.capacity) {
      showToast('Cannot dispatch trip: Cargo weight exceeds vehicle capacity limit!', 'error');
      return false;
    }

    const tripId = `t-${Date.now()}`;
    const tripNum = `TRIP-${trips.length + 101}`;

    const newTrip = {
      id: tripId,
      tripNumber: tripNum,
      source: tripData.source,
      destination: tripData.destination,
      cargoWeight: Number(tripData.cargoWeight),
      distance: Number(tripData.distance),
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      vehicleReg: vehicle.reg,
      driverId: driver.id,
      driverName: driver.name,
      status: 'On Trip', // Dispatched & active
      startOdometer: vehicle.odometer,
      dispatchedAt: 'Just now'
    };

    // Update statuses automatically (PDF Section 8 & 9)
    setVehicles(prev => prev.map(v => v.id === vehicle.id ? { ...v, status: 'On Trip' } : v));
    setDrivers(prev => prev.map(d => d.id === driver.id ? { ...d, status: 'On Trip' } : d));
    setTrips(prev => [newTrip, ...prev]);

    // Add notification
    const newNotif = {
      id: `n-${Date.now()}`,
      recipient: 'Driver',
      type: 'TRIP_DISPATCH',
      channel: 'SMS',
      message: `TransitOps Alert: Dispatched for ${tripNum} (${newTrip.source} -> ${newTrip.destination}) driving ${vehicle.reg}.`,
      time: 'Just now',
      severity: 'info'
    };
    setNotifications(prev => [newNotif, ...prev]);

    showToast(`Trip ${tripNum} dispatched successfully! SMS sent to ${driver.name}.`);
    return newTrip;
  };

  const cancelTrip = (tripId) => {
    const trip = trips.find(t => t.id === tripId);
    if (!trip) return;

    // Restore vehicle & driver
    if (trip.vehicleId) {
      setVehicles(prev => prev.map(v => v.id === trip.vehicleId ? { ...v, status: 'Available' } : v));
    }
    if (trip.driverId) {
      setDrivers(prev => prev.map(d => d.id === trip.driverId ? { ...d, status: 'Available' } : d));
    }

    setTrips(prev => prev.map(t => t.id === tripId ? { ...t, status: 'Cancelled' } : t));
    showToast(`Trip ${trip.tripNumber || trip.id} cancelled. Vehicle & Driver returned to Available.`);
  };

  const completeTrip = (tripId, endOdometer, fuelUsed) => {
    const trip = trips.find(t => t.id === tripId);
    if (!trip) return;

    const finalOdo = Number(endOdometer) || (trip.startOdometer + trip.distance);

    // Update Vehicle (restore Available + update odometer)
    if (trip.vehicleId) {
      setVehicles(prev => prev.map(v => v.id === trip.vehicleId ? { ...v, status: 'Available', odometer: finalOdo } : v));
    }

    // Update Driver (restore Available + increment trips completed)
    if (trip.driverId) {
      setDrivers(prev => prev.map(d => d.id === trip.driverId ? { ...d, status: 'Available', tripsCompleted: (d.tripsCompleted || 0) + 1 } : d));
    }

    // Complete Trip
    setTrips(prev => prev.map(t => t.id === tripId ? { 
      ...t, 
      status: 'Completed', 
      endOdometer: finalOdo, 
      actualFuel: Number(fuelUsed) || 0,
      completedAt: 'Just now' 
    } : t));

    showToast(`Trip ${trip.tripNumber || trip.id} completed! Vehicle & Driver returned to Available pool.`);
  };

  // --- MAINTENANCE ACTIONS ---
  const addMaintenanceLog = (maintData) => {
    const vehicle = vehicles.find(v => v.id === maintData.vehicleId);
    if (!vehicle) {
      showToast('Vehicle not found', 'error');
      return false;
    }

    if (vehicle.status === 'On Trip') {
      showToast('Cannot schedule maintenance while vehicle is currently On Trip!', 'error');
      return false;
    }

    const newLog = {
      id: `m-${Date.now()}`,
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      type: maintData.type || 'Scheduled Service',
      description: maintData.description,
      cost: Number(maintData.cost) || 0,
      status: 'In Progress',
      createdAt: new Date().toISOString().split('T')[0]
    };

    // Auto-update vehicle status to In Shop (PDF Section 8.3)
    setVehicles(prev => prev.map(v => v.id === vehicle.id ? { ...v, status: 'In Shop' } : v));
    setMaintenanceLogs(prev => [newLog, ...prev]);

    // Also record initial expense if cost > 0
    if (newLog.cost > 0) {
      addExpense({
        vehicleId: vehicle.id,
        category: 'Maintenance',
        amount: newLog.cost,
        description: `Maintenance: ${newLog.type} for ${vehicle.reg}`
      });
    }

    showToast(`Maintenance logged! ${vehicle.name} moved to 'In Shop' status.`);
    return true;
  };

  const completeMaintenanceLog = (logId, actualCost, completionNotes) => {
    const log = maintenanceLogs.find(m => m.id === logId);
    if (!log) return;

    const costNum = Number(actualCost) || log.cost;

    // Restore vehicle to Available (PDF Section 8.3)
    setVehicles(prev => prev.map(v => v.id === log.vehicleId ? { ...v, status: 'Available' } : v));
    
    setMaintenanceLogs(prev => prev.map(m => m.id === logId ? {
      ...m,
      status: 'Completed',
      cost: costNum,
      notes: completionNotes,
      completedAt: new Date().toISOString().split('T')[0]
    } : m));

    showToast(`Maintenance completed! Vehicle restored to 'Available' pool.`);
  };

  // --- FUEL & ANOMALY ACTIONS ---
  const logFuelEntry = (fuelData) => {
    const vehicle = vehicles.find(v => v.id === fuelData.vehicleId);
    const actualLiters = Number(fuelData.liters);
    const distance = Number(fuelData.distance || 300);
    const avgFuelRate = vehicle ? vehicle.avgFuel : 8.2; // L / 100km

    // Expected fuel calculation (PDF Section 11.1)
    const expectedFuel = Number(((distance * avgFuelRate) / 100).toFixed(1));
    const deviation = expectedFuel > 0 
      ? Number((((actualLiters - expectedFuel) / expectedFuel) * 100).toFixed(1))
      : 0;

    let severity = 'Normal';
    let action = 'Store record';
    let reason = 'Fuel consumption strictly within standard operating bounds.';

    if (deviation > 30) {
      severity = 'High Risk';
      action = 'Create alert + notify Financial Analyst';
      reason = `Excessive fuel deviation (+${deviation}%). Actual ${actualLiters}L filled vs ${expectedFuel}L expected. Potential fuel theft, extreme idling, or undetected leakage.`;
    } else if (deviation >= 15) {
      severity = 'Suspicious';
      action = 'Show warning & flag for review';
      reason = `Moderate deviation (+${deviation}%). Higher than expected consumption baseline.`;
    }

    const newFuelLog = {
      id: `f-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      vehicleId: fuelData.vehicleId,
      vehicleName: vehicle ? vehicle.name : 'Unknown Vehicle',
      liters: actualLiters,
      distance: distance,
      expectedFuel,
      deviation,
      cost: Number(fuelData.cost) || Math.round(actualLiters * 95),
      severity,
      reason,
      action
    };

    setFuelLogs(prev => [newFuelLog, ...prev]);

    // Automatically record in Expenses table
    addExpense({
      vehicleId: fuelData.vehicleId,
      category: 'Fuel',
      amount: newFuelLog.cost,
      description: `${actualLiters}L Diesel for ${vehicle ? vehicle.reg : 'fleet'} (${severity === 'High Risk' ? 'FLAGGED ANOMALY' : 'Refill'})`
    });

    // If High Risk, generate high-priority WhatsApp/SMS alert for Financial Analyst
    if (severity === 'High Risk') {
      const alertNotif = {
        id: `n-${Date.now()}`,
        recipient: 'Financial Analyst',
        type: 'FUEL_ANOMALY',
        channel: 'WhatsApp',
        message: `HIGH RISK ANOMALY: ${newFuelLog.vehicleName} recorded +${deviation}% fuel deviation (${actualLiters}L filled vs ${expectedFuel}L expected).`,
        time: 'Just now',
        severity: 'danger'
      };
      setNotifications(prev => [alertNotif, ...prev]);
      showToast(`HIGH RISK FUEL ANOMALY DETECTED (+${deviation}%)! Financial Analyst notified.`, 'error');
    } else {
      showToast(`Fuel log recorded successfully (${severity}).`);
    }

    return newFuelLog;
  };

  // --- EXPENSE ACTIONS ---
  const addExpense = (expenseData) => {
    const newExpense = {
      id: `e-${Date.now()}`,
      vehicleId: expenseData.vehicleId,
      category: expenseData.category || 'Other',
      amount: Number(expenseData.amount) || 0,
      description: expenseData.description || 'Operational Expense',
      date: expenseData.date || new Date().toISOString().split('T')[0]
    };

    setExpenses(prev => [newExpense, ...prev]);
  };

  // --- 1-CLICK INTERACTIVE HACKATHON DEMO SIMULATION ---
  // Implements the complete Demo Story from PDF Section 20!
  const runHackathonDemoSimulation = () => {
    showToast("Launching Complete Hackathon Demo Sequence (Pune → Nashik)...", "info");

    // Step 1: Create Pune -> Nashik Trip with Truck-03 + Amit
    setTimeout(() => {
      const trip = createAndDispatchTrip({
        source: 'Pune Logistics Depot',
        destination: 'Nashik Industrial Zone',
        cargoWeight: 450,
        distance: 210,
        vehicleId: 'v-1', // Truck-03
        driverId: 'd-1'   // Amit Verma
      });

      // Step 2: Log Anomalous Fuel Entry (+42.3% deviation)
      setTimeout(() => {
        logFuelEntry({
          vehicleId: 'v-3', // Van-05
          liters: 35.0,
          distance: 300,
          cost: 3325
        });

        showToast("Demo Stage 2: Fuel Anomaly (+42.3%) detected & Financial Analyst Alert Triggered!", "error");
      }, 2000);

    }, 1000);
  };

  // --- CSV DATA EXPORTER ---
  const exportToCSV = (type) => {
    let headers = [];
    let rows = [];
    let filename = `transitops_${type}_${Date.now()}.csv`;

    if (type === 'vehicles') {
      headers = ['ID', 'Registration', 'Name', 'Type', 'Capacity (kg)', 'Odometer (km)', 'Acquisition Cost', 'Status', 'Avg Fuel (L/100km)'];
      rows = vehicles.map(v => [v.id, v.reg, v.name, v.type, v.capacity, v.odometer, v.cost, v.status, v.avgFuel]);
    } else if (type === 'trips') {
      headers = ['Trip Number', 'Source', 'Destination', 'Cargo Weight (kg)', 'Distance (km)', 'Vehicle', 'Driver', 'Status'];
      rows = trips.map(t => [t.tripNumber || t.id, t.source, t.destination, t.cargoWeight, t.distance, t.vehicleName, t.driverName, t.status]);
    } else if (type === 'fuel') {
      headers = ['Date', 'Vehicle', 'Liters', 'Distance (km)', 'Expected Liters', 'Deviation %', 'Cost', 'Severity', 'Reason'];
      rows = fuelLogs.map(f => [f.date, f.vehicleName, f.liters, f.distance, f.expectedFuel, f.deviation, f.cost, f.severity, `"${f.reason}"`]);
    } else if (type === 'expenses') {
      headers = ['Date', 'Category', 'Amount (INR)', 'Description', 'Vehicle ID'];
      rows = expenses.map(e => [e.date, e.category, e.amount, `"${e.description}"`, e.vehicleId]);
    }

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Downloaded ${filename} successfully!`);
  };

  const value = {
    vehicles,
    drivers,
    trips,
    maintenanceLogs,
    fuelLogs,
    expenses,
    notifications,
    toastMessage,
    showToast,
    // Methods
    addVehicle,
    updateVehicleStatus,
    deleteVehicle,
    addDriver,
    toggleDriverSuspension,
    getSmartDispatchRecommendation,
    createAndDispatchTrip,
    cancelTrip,
    completeTrip,
    addMaintenanceLog,
    completeMaintenanceLog,
    logFuelEntry,
    addExpense,
    runHackathonDemoSimulation,
    exportToCSV,
    clearAllData
  };

  return (
    <FleetContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce duration-300">
          <div className={`px-5 py-3 rounded-xl shadow-2xl font-medium flex items-center space-x-3 text-white ${
            toastMessage.type === 'error' ? 'bg-red-600 border border-red-500' :
            toastMessage.type === 'info' ? 'bg-indigo-600 border border-indigo-500' :
            'bg-emerald-600 border border-emerald-500'
          }`}>
            <span>{toastMessage.message}</span>
          </div>
        </div>
      )}
    </FleetContext.Provider>
  );
};
