const { sendSMS } = require('../services/notificationService');

let notifications = [
  { id: '1', recipient: 'Safety Officer', type: 'LICENSE_EXPIRY', channel: 'SMS', message: 'Alert: Driver Bob Wilson license expires in 6 days (Cat: Heavy Transport).', status: 'Sent', sentAt: '10 mins ago', severity: 'warning' },
  { id: '2', recipient: 'Financial Analyst', type: 'FUEL_ANOMALY', channel: 'WhatsApp', message: 'Alert: Van-05 recorded +42.3% fuel consumption deviation (35L actual vs 24.6L expected).', status: 'Sent', sentAt: '35 mins ago', severity: 'danger' },
  { id: '3', recipient: 'Driver', type: 'TRIP_DISPATCH', channel: 'SMS', message: 'TransitOps: You have been dispatched for Trip #104: Pune -> Nashik with Truck-03 (TX-12-AB-3456).', status: 'Delivered', sentAt: '1 hour ago', severity: 'info' },
  { id: '4', recipient: 'Fleet Manager', type: 'MAINTENANCE_DUE', channel: 'SMS', message: 'Service Reminder: 2 vehicles due for 50,000km scheduled brake & fluid service.', status: 'Sent', sentAt: '2 hours ago', severity: 'warning' }
];

exports.getAllNotifications = (req, res) => {
  res.json(notifications);
};

exports.sendNotification = async (req, res) => {
  const { recipient, type, channel, message, toPhone } = req.body;
  
  const newNotif = {
    id: `notif-${Date.now()}`,
    recipient: recipient || 'Fleet Manager',
    type: type || 'ALERT',
    channel: channel || 'SMS',
    message: message || 'Operational notification',
    status: 'Sent',
    sentAt: 'Just now',
    severity: type?.includes('ANOMALY') || type?.includes('HIGH') ? 'danger' : 'info'
  };

  notifications.unshift(newNotif);

  if (channel === 'SMS' && toPhone) {
    await sendSMS(toPhone, message);
  }

  res.status(201).json({ success: true, notification: newNotif });
};
