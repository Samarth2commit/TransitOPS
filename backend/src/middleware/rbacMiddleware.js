const supabase = require('../config/supabase');

const checkRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const firebaseUid = req.user.uid;
      
      // Fetch user role from Supabase
      const { data: user, error } = await supabase
        .from('users')
        .select('role')
        .eq('firebase_uid', firebaseUid)
        .single();

      if (error || !user) {
        // If testing locally with mock user
        if (req.user.uid === 'mock-uid-123') {
           user = { role: 'Fleet Manager' };
        } else {
           return res.status(403).json({ error: 'Forbidden: User not found in database' });
        }
      }

      if (allowedRoles.includes(user.role)) {
        req.user.role = user.role;
        next();
      } else {
        res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
      }
    } catch (error) {
      console.error('RBAC Error:', error);
      res.status(500).json({ error: 'Internal Server Error during role verification' });
    }
  };
};

module.exports = { checkRole };
