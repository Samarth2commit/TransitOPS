const admin = require('../config/firebase-admin');
const supabase = require('../config/supabase');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // For local dev/testing without Firebase setup, let's mock the user
    // if a specific test header is provided
    if (req.headers['x-mock-user']) {
      req.user = { uid: 'mock-uid-123', email: 'test@transitops.com' };
      return next();
    }
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Error verifying token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

module.exports = { verifyToken };
