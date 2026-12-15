import { useState } from 'react';
import { clearPreview, demoRoles, previewSession } from '../domain/session';
import { AuthContext } from './contexts';

export default function DemoProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => previewSession(sessionStorage, true));

  function loginAsRole(role) {
    setCurrentUser(previewSession(sessionStorage, true, role));
  }

  function logout() {
    clearPreview(sessionStorage);
    setCurrentUser(null);
  }

  return (
    <AuthContext.Provider value={{ currentUser, role: currentUser?.role, demoOnly: true, demoRoles, loginAsRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
