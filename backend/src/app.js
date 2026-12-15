const path = require('node:path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });
const { managers, verifyIdentity } = require('./middleware/authMiddleware');
const { router, sheetsConfigured, session } = require('./routes/fleetRoutes');

const app = express();
app.disable('x-powered-by');
if (process.env.FRONTEND_ORIGIN) app.use(cors({ origin: process.env.FRONTEND_ORIGIN }));
app.use(express.json({ limit: '72kb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', google: managers().length > 0, sheets: sheetsConfigured() });
});
app.get('/api/session', verifyIdentity, session);
app.use('/api/fleet', router);

if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/vehicles', require('./routes/vehicleRoutes'));
  app.use('/api/drivers', require('./routes/driverRoutes'));
  app.use('/api/trips', require('./routes/tripRoutes'));
  app.use('/api/maintenance', require('./routes/maintenanceRoutes'));
  app.use('/api/fuel', require('./routes/fuelRoutes'));
  app.use('/api/expenses', require('./routes/expenseRoutes'));
  app.use('/api/qr', require('./routes/qrRoutes'));
  app.use('/api/notifications', require('./routes/notificationRoutes'));
  app.use('/api/intelligence', require('./routes/intelligenceRoutes'));
  app.use('/api/analytics', require('./routes/analyticsRoutes'));
}
app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown API route.' }));

const dist = path.resolve(__dirname, '../../frontend/build');
app.use(express.static(dist));
app.get('/{*path}', (req, res) => res.sendFile(path.join(dist, 'index.html')));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  res.status(error.status || 500).json({ error: 'Unable to process request.' });
});

module.exports = app;
