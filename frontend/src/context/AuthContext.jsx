import { createContext, useContext, useEffect, useState } from 'react';
import { auth, loginWithGoogle, logout as firebaseLogout } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('transitops_demo_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    // Default active user for instant demo experience
    return {
      uid: 'demo-fleet-manager',
      email: 'manager@transitops.com',
      displayName: 'Fleet Manager',
      role: 'Fleet Manager'
    };
  });

  const [demoRole, setDemoRole] = useState(() => {
    return localStorage.getItem('transitops_demo_role') || 'Fleet Manager';
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Sync with Firebase auth if user signs in with Google
    let unsubscribe = () => {};
    try {
      if (auth) {
        unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (user) {
            const mappedUser = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || user.email.split('@')[0],
              role: demoRole
            };
            setCurrentUser(mappedUser);
            localStorage.setItem('transitops_demo_user', JSON.stringify(mappedUser));
          }
        });
      }
    } catch (e) {
      console.warn("Firebase Auth listener initialized in offline/demo mode");
    }

    return () => unsubscribe();
  }, [demoRole]);

  const changeDemoRole = (newRole) => {
    setDemoRole(newRole);
    localStorage.setItem('transitops_demo_role', newRole);
    if (currentUser) {
      const updated = { ...currentUser, role: newRole };
      setCurrentUser(updated);
      localStorage.setItem('transitops_demo_user', JSON.stringify(updated));
    }
  };

  const loginAsRole = (roleName) => {
    const roleUsers = {
      'Fleet Manager': {
        uid: 'demo-fm-01',
        email: 'manager@transitops.com',
        displayName: 'Rahul Sharma (Fleet Mgr)',
        role: 'Fleet Manager'
      },
      'Driver': {
        uid: 'demo-dr-02',
        email: 'driver.amit@transitops.com',
        displayName: 'Amit Verma (Senior Driver)',
        role: 'Driver'
      },
      'Safety Officer': {
        uid: 'demo-so-03',
        email: 'safety@transitops.com',
        displayName: 'Dr. Priya Patel (Safety Head)',
        role: 'Safety Officer'
      },
      'Financial Analyst': {
        uid: 'demo-fa-04',
        email: 'finance@transitops.com',
        displayName: 'Karan Mehta (Cost Analyst)',
        role: 'Financial Analyst'
      }
    };

    const userObj = roleUsers[roleName] || roleUsers['Fleet Manager'];
    setCurrentUser(userObj);
    setDemoRole(roleName);
    localStorage.setItem('transitops_demo_user', JSON.stringify(userObj));
    localStorage.setItem('transitops_demo_role', roleName);
  };

  const loginWithGoogleAuth = async () => {
    try {
      await loginWithGoogle();
    } catch (err) {
      console.warn("Google login failed, activating Fleet Manager demo session:", err);
      loginAsRole('Fleet Manager');
    }
  };

  const logout = async () => {
    try {
      await firebaseLogout();
    } catch (e) {}
    setCurrentUser(null);
    localStorage.removeItem('transitops_demo_user');
  };

  const value = {
    currentUser,
    role: demoRole,
    demoRole,
    setDemoRole: changeDemoRole,
    loginAsRole,
    login: loginWithGoogleAuth,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
