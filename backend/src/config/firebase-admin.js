const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const projectId = process.env.FIREBASE_PROJECT_ID || 'transitops-5aa35';
module.exports = getAuth(initializeApp({ projectId }));
