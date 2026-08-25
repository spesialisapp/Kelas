// Kelas - Firebase Configuration
// kelas.spesialis.app — shares spesialis-project with all Spesialis products

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSy...T4XE",
  authDomain: "spesialis-project.firebaseapp.com",
  projectId: "spesialis-project",
  storageBucket: "spesialis-project.firebasestorage.app",
  messagingSenderId: "170520867044",
  appId: "1:170520867044:web:2336256821e8ab91c87cf1"
}

// Initialize Firebase (singleton-safe)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Named + default export
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
