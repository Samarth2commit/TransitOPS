import { useEffect, useState } from 'react';
import { AuthContext } from './contexts';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, loginWithGoogle, logout as firebaseLogout } from '../services/firebase';
import { apiService } from '../services/apiService';
import { attemptLogin, previewSession, clearPreview, demoRoles } from '../domain/session';

const demoEnabled = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO === 'true';

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [googleReady, setGoogleReady] = useState(import.meta.env.MODE !== 'cloudflare');
  useEffect(() => {
    if (import.meta.env.MODE !== 'cloudflare' || currentUser || !navigator.onLine || location.pathname === '/tracking') return;
    const controller = new AbortController();
    fetch('/api/health', { signal: controller.signal })
      .then(response => response.json())
      .then(status => setGoogleReady(status.google === true))
      .catch(() => {});
    return () => controller.abort();
  }, [currentUser]);

  useEffect(() => {
    let version = 0;
    const unsubscribe = onAuthStateChanged(auth, async user => {
      const request = ++version;
      if (!user) {
        setCurrentUser(previewSession(sessionStorage, demoEnabled));
        setLoading(false);
        setBusy(false);
        return;
      }
      clearPreview(sessionStorage);
      setCurrentUser(null);
      setBusy(true);
      try {
        const session = await apiService.session(user);
        if (version !== request) return;
        setCurrentUser({ ...session, displayName: session.name || session.email });
        setError('');
      } catch (failure) {
        if (version !== request) return;
        setError(failure.message);
        await firebaseLogout().catch(() => setError('Unable to end the Google session. Reload to retry.'));
      } finally {
        if (version === request) {
          setLoading(false);
          setBusy(false);
        }
      }
    });
    return () => { version++; unsubscribe(); };
  }, []);

  async function login() {
    setBusy(true);
    setError('');
    const failure = await attemptLogin(sessionStorage, loginWithGoogle);
    if (failure) {
      setError(failure);
      setBusy(false);
    }
  }

  function loginAsRole(role) {
    if (auth.currentUser || busy) return;
    const user = previewSession(sessionStorage, demoEnabled, role);
    if (!user) return;
    setError('');
    setCurrentUser(user);
  }

  async function logout() {
    clearPreview(sessionStorage);
    setCurrentUser(null);
    setError('');
    if (auth.currentUser) {
      try { await firebaseLogout(); }
      catch { setError('Google sign-out failed. Check your connection and try again.'); }
    }
  }

  if (loading) return <p role="status" className="p-10 text-center">Checking your session…</p>;
  return (
    <AuthContext.Provider value={{ currentUser, role: currentUser?.role, apiService, demoEnabled, demoRoles, loginAsRole, login, logout, busy, error, googleReady }}>
      {children}
    </AuthContext.Provider>
  );
}
