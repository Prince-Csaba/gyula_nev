// Central User Management Firebase Config
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Central User Firebase configuration
const centralUserConfig = {
  apiKey: process.env.NEXT_PUBLIC_CENTRAL_USER_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_CENTRAL_USER_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_CENTRAL_USER_PROJECT_ID, // "csaba-bolyai-users"
  storageBucket: process.env.NEXT_PUBLIC_CENTRAL_USER_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_CENTRAL_USER_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_CENTRAL_USER_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_CENTRAL_USER_MEASUREMENT_ID
};

// App-specific Firebase configuration (current tatai-patara project)
const appSpecificConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID, // "tatai-patara-2026"
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Initialize both Firebase apps
const centralUserApp = initializeApp(centralUserConfig, 'centralUser');
const appSpecificApp = initializeApp(appSpecificConfig, 'appSpecific');

// Central User Services (for authentication and user profiles)
export const centralAuth = getAuth(centralUserApp);
export const centralDB = getFirestore(centralUserApp);

// App-specific Services (for app data like programs, locations)
export const appAuth = getAuth(appSpecificApp);
export const appDB = getFirestore(appSpecificApp);

export { centralUserApp, appSpecificApp };