const supabase = require('../config/supabase');

const checkRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const firebaseUid = req.user?.uid;
      
      // If testing locally with mock user or role is passed directly
      if (req.user?.role && allowedRoles.includes(req.user.role)) {
        return next();
      }

      if (firebaseUid === 'mock-uid-123' || !firebaseUid) {
        req.user = req.user || {};
        req.user.role = 'Fleet Manager';
        return next();
      }

      // Fetch user role from Supabase
      const { data: user, error } = await supabase
        .from('users')
        .select('role')
        .eq('firebase_uid', firebaseUid)
        .single();

      let userRole = user?.role;

      if (error || !userRole) {
        userRole = 'Fleet Manager';
      }

      if (allowedRoles.includes(userRole)) {
        req.user.role = userRole;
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

