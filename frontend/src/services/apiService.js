const BASE_URL = 'http://localhost:5000/api';

// Helper for making API calls with standard headers
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('transitops_token');
  const role = localStorage.getItem('transitops_demo_role') || 'Fleet Manager';

  const headers = {
    'Content-Type': 'application/json',
    'x-mock-user': 'true',
    'x-user-role': role,
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    console.warn(`[TransitOps API Warning] ${endpoint}:`, err.message);
    throw err;
  }
}

export const apiService = {
  // Health
  checkHealth: () => request('/health'),

  // Vehicles
  getVehicles: () => request('/vehicles'),
  createVehicle: (data) => request('/vehicles', { method: 'POST', body: JSON.stringify(data) }),
  updateVehicle: (id, data) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteVehicle: (id) => request(`/vehicles/${id}`, { method: 'DELETE' }),

  // Drivers
  getDrivers: () => request('/drivers'),
  createDriver: (data) => request('/drivers', { method: 'POST', body: JSON.stringify(data) }),
  updateDriver: (id, data) => request(`/drivers/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Trips
  getTrips: () => request('/trips'),
  createTrip: (data) => request('/trips', { method: 'POST', body: JSON.stringify(data) }),
  dispatchTrip: (id) => request(`/trips/${id}/dispatch`, { method: 'POST' }),
  completeTrip: (id, endOdometer) => request(`/trips/${id}/complete`, { method: 'POST', body: JSON.stringify({ end_odometer: endOdometer }) }),
  cancelTrip: (id) => request(`/trips/${id}/cancel`, { method: 'POST' }),

  // Maintenance
  getMaintenance: () => request('/maintenance'),
  createMaintenance: (data) => request('/maintenance', { method: 'POST', body: JSON.stringify(data) }),
  completeMaintenance: (id, cost) => request(`/maintenance/${id}/complete`, { method: 'POST', body: JSON.stringify({ cost }) }),

  // Fuel & Expenses
  getFuelLogs: () => request('/fuel'),
  createFuelLog: (data) => request('/fuel', { method: 'POST', body: JSON.stringify(data) }),
  getExpenses: () => request('/expenses'),
  createExpense: (data) => request('/expenses', { method: 'POST', body: JSON.stringify(data) }),

  // QR Check-In / Check-Out
  qrCheckIn: (data) => request('/qr/checkin', { method: 'POST', body: JSON.stringify(data) }),
  qrCheckOut: (data) => request('/qr/checkout', { method: 'POST', body: JSON.stringify(data) }),

  // Intelligence & Dispatch
  getRecommendation: (tripDetails) => request('/intelligence/recommend-dispatch', { method: 'POST', body: JSON.stringify(tripDetails) }),

  // Analytics & Notifications
  getDashboardAnalytics: () => request('/analytics/dashboard'),
  getNotifications: () => request('/notifications'),
  sendNotification: (data) => request('/notifications/send', { method: 'POST', body: JSON.stringify(data) }),
};
