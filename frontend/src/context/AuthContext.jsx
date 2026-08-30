import { createContext, useContext, useEffect, useState } from 'react';
import { auth, loginWithGoogle, logout as firebaseLogout } from '../services/firebase';
import { onAuthStateChanged } from 'firebase/auth';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Here we would typically sync with our backend to get the role
        // For now, mock it if backend isn't fully hooked up
        const token = await user.getIdToken();
        
        try {
           const res = await fetch('http://localhost:5000/api/auth/sync', {
             method: 'POST',
             headers: {
               'Authorization': `Bearer ${token}`
             }
           });
           if(res.ok) {
              const data = await res.json();
              setRole(data.user.role);
           }
        } catch (e) {
           console.warn("Could not sync with backend, using default role", e);
           setRole('Fleet Manager');
        }

        setCurrentUser(user);
      } else {
        setCurrentUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async () => {
    await loginWithGoogle();
  };

  const logout = async () => {
    await firebaseLogout();
  };

  const value = {
    currentUser,
    role,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
