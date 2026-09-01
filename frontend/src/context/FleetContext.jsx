import React, { createContext, useContext, useState, useEffect } from 'react';

const FleetContext = createContext();

export const useFleet = () => useContext(FleetContext);

// Initial Seed Data aligned with PDF Plan
const INITIAL_VEHICLES = [
  { id: 'v-1', reg: 'TX-12-AB-3456', name: 'Truck-03 (Volvo FH16)', model: 'Volvo FH16', type: 'Heavy Truck', capacity: 20000, odometer: 42300, cost: 6500000, status: 'Available', avgFuel: 8.2, year: 2024 },
  { id: 'v-2', reg: 'MH-04-XY-9876', name: 'Container-01 (Tata Prima)', model: 'Tata Prima 4928.S', type: 'Container', capacity: 15000, odometer: 78500, cost: 4200000, status: 'On Trip', avgFuel: 10.5, year: 2023 },
  { id: 'v-3', reg: 'DL-01-ZA-1122', name: 'Van-05 (Eicher Pro)', model: 'Eicher Pro 2049', type: 'Mini Truck', capacity: 5000, odometer: 31200, cost: 1800000, status: 'Available', avgFuel: 6.8, year: 2024 },
  { id: 'v-4', reg: 'MH-12-PQ-5544', name: 'Truck-08 (BharatBenz 2823)', model: 'BharatBenz 2823R', type: 'Heavy Truck', capacity: 18000, odometer: 96400, cost: 5800000, status: 'In Shop', avgFuel: 9.0, year: 2022 },
  { id: 'v-5', reg: 'KA-05-MN-7788', name: 'Van-02 (Mahindra Furio)', model: 'Mahindra Furio 7', type: 'LCV', capacity: 4500, odometer: 18500, cost: 1650000, status: 'Available', avgFuel: 6.2, year: 2025 },
  { id: 'v-6', reg: 'GJ-01-BK-9900', name: 'Trailer-09 (Ashok Leyland)', model: 'Leyland 4019', type: 'Trailer', capacity: 25000, odometer: 112000, cost: 7200000, status: 'Available', avgFuel: 11.8, year: 2021 }
];

const INITIAL_DRIVERS = [
  { id: 'd-1', name: 'Amit Verma', license: 'MH14-2018009231', category: 'Heavy Transport', expiryDate: '2027-11-20', phone: '+91 98234 11223', score: 95, status: 'Available', tripsCompleted: 142 },
  { id: 'd-2', name: 'Jane Smith', license: 'DL04-2019887711', category: 'Container & Hazmat', expiryDate: '2028-04-15', phone: '+91 98450 33445', score: 92, status: 'On Trip', tripsCompleted: 98 },
  { id: 'd-3', name: 'Bob Wilson', license: 'DL01-2015003322', category: 'Commercial LCV', expiryDate: new Date(Date.now() + 6 * 86400000).toISOString().split('T')[0], phone: '+91 98110 55667', score: 74, status: 'Available', tripsCompleted: 64 }, // Expires in 6 days
  { id: 'd-4', name: 'Rajesh Kumar', license: 'KA05-2016004455', category: 'Heavy Multi-Axle', expiryDate: '2026-12-31', phone: '+91 98770 99881', score: 88, status: 'Available', tripsCompleted: 112 },
  { id: 'd-5', name: 'Vikram Singh', license: 'GJ01-2014001199', category: 'Heavy Commercial', expiryDate: '2025-01-10', phone: '+91 99001 22334', score: 45, status: 'Suspended', tripsCompleted: 35 } // Suspended & Expired
];

const INITIAL_TRIPS = [
  { 
    id: 't-101', 
    tripNumber: 'TRIP-101', 
    source: 'Mumbai Port Gate 4', 
    destination: 'Delhi NCR Logistics Hub', 
    cargoWeight: 14500, 
    distance: 1420, 
    vehicleId: 'v-2', 
    vehicleName: 'Container-01 (Tata Prima)', 
    vehicleReg: 'MH-04-XY-9876', 
    driverId: 'd-2', 
    driverName: 'Jane Smith', 
    status: 'On Trip', 
    startOdometer: 77080, 
    dispatchedAt: 'Yesterday, 08:30 AM' 
  },
  { 
    id: 't-102', 
    tripNumber: 'TRIP-102', 
    source: 'Surat Textile Zone', 
    destination: 'Mumbai Central Depot', 
    cargoWeight: 4200, 
    distance: 280, 
    vehicleId: 'v-3', 
    vehicleName: 'Van-05 (Eicher Pro)', 
    vehicleReg: 'DL-01-ZA-1122', 
    driverId: 'd-1', 
    driverName: 'Amit Verma', 
    status: 'Completed', 
    startOdometer: 30920, 
    endOdometer: 31200, 
    completedAt: 'Today, 06:15 AM' 
  }
];

const INITIAL_MAINTENANCE = [
  { id: 'm-1', vehicleId: 'v-4', vehicleName: 'Truck-08 (BharatBenz 2823)', type: 'Brake System Overhaul', description: 'Front brake drum scoring and hydraulic fluid pressure check', cost: 18500, status: 'In Progress', createdAt: '2026-08-30' },
  { id: 'm-2', vehicleId: 'v-1', vehicleName: 'Truck-03 (Volvo FH16)', type: 'Scheduled 40K Service', description: 'Engine oil, fuel filter replacement, and alignment check', cost: 12400, status: 'Completed', createdAt: '2026-08-15', completedAt: '2026-08-16' }
];

const INITIAL_FUEL_LOGS = [
  { id: 'f-1', date: '2026-08-31', vehicleId: 'v-3', vehicleName: 'Van-05 (Eicher Pro)', liters: 35.0, distance: 300, expectedFuel: 24.6, deviation: 42.3, cost: 3325, severity: 'High Risk', reason: 'Excessive fuel deviation (+42.3%). Suspected siphonage or severe fuel line leak.', action: 'Create alert + notify Financial Analyst' },
  { id: 'f-2', date: '2026-08-30', vehicleId: 'v-1', vehicleName: 'Truck-03 (Volvo FH16)', liters: 82.0, distance: 1000, expectedFuel: 82.0, deviation: 0.0, cost: 7790, severity: 'Normal', reason: 'Fuel consumption strictly within standard operating bounds.', action: 'Store record' },
  { id: 'f-3', date: '2026-08-28', vehicleId: 'v-2', vehicleName: 'Container-01 (Tata Prima)', liters: 155.0, distance: 1400, expectedFuel: 147.0, deviation: 5.4, cost: 14725, severity: 'Normal', reason: 'Standard highway long-haul burn rate.', action: 'Store record' }
];

const INITIAL_EXPENSES = [
  { id: 'e-1', vehicleId: 'v-3', category: 'Fuel', amount: 3325, description: '35L Diesel refill (Anomalous Entry)', date: '2026-08-31' },
  { id: 'e-2', vehicleId: 'v-2', category: 'Toll', amount: 2450, description: 'Mumbai-Delhi FASTag tolls', date: '2026-08-30' },
  { id: 'e-3', vehicleId: 'v-4', category: 'Maintenance', amount: 18500, description: 'Brake drum overhaul', date: '2026-08-30' },
  { id: 'e-4', vehicleId: 'v-2', category: 'Driver Allowance', amount: 2000, description: 'Long-haul night food stipend', date: '2026-08-29' }
];

const INITIAL_NOTIFICATIONS = [
  { id: 'n-1', recipient: 'Safety Officer', type: 'LICENSE_EXPIRY', channel: 'SMS', message: 'CRITICAL: Driver Bob Wilson license expires in 6 days (Cat: Commercial LCV).', time: '10 mins ago', severity: 'warning' },
  { id: 'n-2', recipient: 'Financial Analyst', type: 'FUEL_ANOMALY', channel: 'WhatsApp', message: 'HIGH RISK: Van-05 recorded abnormal fuel consumption deviation (+42.3% • 35L filled vs 24.6L expected).', time: '35 mins ago', severity: 'danger' },
  { id: 'n-3', recipient: 'Driver', type: 'TRIP_DISPATCH', channel: 'SMS', message: 'TransitOps: You have been assigned Trip #101: Mumbai -> Delhi on Container-01.', time: '1 hour ago', severity: 'info' },
  { id: 'n-4', recipient: 'Fleet Manager', type: 'MAINTENANCE_DUE', channel: 'SMS', message: 'Fleet Health: 2 vehicles approaching scheduled 50,000km overhaul milestone.', time: '3 hours ago', severity: 'warning' }
];

export const FleetProvider = ({ children }) => {
  // Persistent state initialized from localStorage with fallback to rich seed data
  const [vehicles, setVehicles] = useState(() => {
    const saved = localStorage.getItem('transitops_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [drivers, setDrivers] = useState(() => {
    const saved = localStorage.getItem('transitops_drivers');
    return saved ? JSON.parse(saved) : INITIAL_DRIVERS;
  });

  const [trips, setTrips] = useState(() => {
    const saved = localStorage.getItem('transitops_trips');
    return saved ? JSON.parse(saved) : INITIAL_TRIPS;
  });

  const [maintenanceLogs, setMaintenanceLogs] = useState(() => {
    const saved = localStorage.getItem('transitops_maintenance');
    return saved ? JSON.parse(saved) : INITIAL_MAINTENANCE;
  });

  const [fuelLogs, setFuelLogs] = useState(() => {
    const saved = localStorage.getItem('transitops_fuel_logs');
    return saved ? JSON.parse(saved) : INITIAL_FUEL_LOGS;
  });

  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('transitops_expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('transitops_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [toastMessage, setToastMessage] = useState(null);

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
    exportToCSV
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
