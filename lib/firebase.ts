import { initializeApp, getApps, getApp } from "firebase/app";
import { initializeFirestore, getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Logging for debugging (will show in Logcat)
console.log("[Firebase] Initializing with Project ID:", firebaseConfig.projectId);

// Initialize Firebase App
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Singleton for Firestore to prevent "already initialized" errors
let db: any;
try {
  // Try to initialize with settings
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
  });
  console.log("[Firebase] Firestore initialized with Long Polling.");
} catch (e) {
  // If already initialized, just get the existing instance
  db = getFirestore(app);
  console.log("[Firebase] Firestore instance retrieved (already initialized).");
}

export { db };
