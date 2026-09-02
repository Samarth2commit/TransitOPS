const admin = require('firebase-admin');

// IMPORTANT: Replace with actual service account key JSON content in production
// For development, we'll initialize without credentials if they aren't provided, 
// though it will throw an error when used until you add them.
// const serviceAccount = require('../../service-account.json');

try {
  admin.initializeApp({
    // credential: admin.credential.cert(serviceAccount)
  });
  console.log('Firebase Admin initialized successfully');
} catch (error) {
  console.error('Firebase Admin initialization error:', error);
}

module.exports = admin;
