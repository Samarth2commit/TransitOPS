import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCuFEPcdVM-sd-g34gn97zkjkx3a2A4dcE",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "transitops-faa17.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "transitops-faa17",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:258219714218:web:dde27804ae9e11a18052d3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({ prompt: 'select_account' });
export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);
