import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCuFEPcdVM-sd-g34gn97zkjkx3a2A4dcE",
  authDomain: "transitops-faa17.firebaseapp.com",
  projectId: "transitops-faa17",
  storageBucket: "transitops-faa17.firebasestorage.app",
  messagingSenderId: "258219714218",
  appId: "1:258219714218:web:dde27804ae9e11a18052d3",
  measurementId: "G-EJ9L6XV30S"
};

const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Login Error:", error);
    throw error;
  }
};

export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout Error:", error);
    throw error;
  }
};
