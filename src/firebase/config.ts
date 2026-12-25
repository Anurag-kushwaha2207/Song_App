import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

// Load config from firebase-applet-config.json or environment
let firebaseConfig: any = {
  projectId: env.VITE_FIREBASE_PROJECT_ID || "gen-lang-client-0542533039",
  appId: env.VITE_FIREBASE_APP_ID || "1:593431660336:web:a9c45daf7b9bed37b9eaf5",
  apiKey: env.VITE_FIREBASE_API_KEY || "AIzaSyC_GcKj5tvUqzA7NS11f0Khi7qTq4A5oo0",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "gen-lang-client-0542533039.firebaseapp.com",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "gen-lang-client-0542533039.firebasestorage.app",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "593431660336"
};

if (appletConfig) {
  firebaseConfig = { ...firebaseConfig, ...appletConfig };
}

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const databaseId = firebaseConfig.firestoreDatabaseId || "(default)";

export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== "(default)"
  ? initializeFirestore(app, {}, databaseId)
  : getFirestore(app);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
