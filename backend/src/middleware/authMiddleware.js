const firebase = require('../config/firebase-admin');

function managers() {
  return (process.env.MANAGER_EMAILS || '').toLowerCase().split(',').map(email => email.trim()).filter(Boolean);
}

async function verifyIdentity(req, res, next) {
  const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: 'Sign in with Google to continue.' });
  if (!managers().length) return res.status(503).json({ error: 'Set MANAGER_EMAILS on the server to enable sign-in.' });
  let user;
  try {
    user = await firebase.verifyIdToken(token);
  } catch {
    return res.status(401).json({ error: 'Could not verify your Google session. Sign in again.' });
  }
  if (user.firebase?.sign_in_provider !== 'google.com' || !user.email_verified || !user.email) {
    return res.status(403).json({ error: 'This Google account does not have access to this fleet.' });
  }
  req.user = { uid: user.uid, email: user.email, name: user.name, role: managers().includes(user.email.toLowerCase()) ? 'Fleet Manager' : null };
  next();
}

function verifyToken(req, res, next) {
  return verifyIdentity(req, res, () => req.user.role ? next() : res.status(403).json({error:'Manager access required.'}));
}

module.exports = { verifyToken, verifyIdentity, managers };
