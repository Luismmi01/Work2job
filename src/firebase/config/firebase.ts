/**
 * Work2Job - Firebase Configuration
 * Modular initialization for client and admin SDKs
 */

import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  connectAuthEmulator,
  type Auth,
  initializeAuth,
} from 'firebase/auth';
import {
  getFirestore,
  connectFirestoreEmulator,
  type Firestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { getStorage, connectStorageEmulator, type FirebaseStorage } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator, type Functions, httpsCallable } from 'firebase/functions';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';

// ============================================
// FIREBASE CONFIG (desde variables de entorno)
// ============================================

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
} as const;

// Validar configuración
const requiredEnvVars = [
  'NEXT_PUBLIC_FIREBASE_API_KEY',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID',
];

if (typeof window !== 'undefined') {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.warn(`[Firebase] Missing env vars: ${missing.join(', ')}`);
  }
}

// ============================================
// CLIENT SDK INITIALIZATION
// ============================================

let firebaseApp: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;
let functions: Functions;
let analytics: Analytics | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (typeof window === 'undefined') {
    throw new Error('Firebase App only available in browser');
  }

  if (getApps().length === 0) {
    firebaseApp = initializeApp(firebaseConfig);
  } else {
    firebaseApp = getApp();
  }
  return firebaseApp;
}

export function getFirebaseAuth(): Auth {
  if (typeof window === 'undefined') {
    throw new Error('Firebase Auth only available in browser');
  }

  if (!auth) {
    const app = getFirebaseApp();
    try {
      auth = initializeAuth(app);
    } catch {
      auth = getAuth(app);
    }
  }
  return auth;
}

export function getFirestoreDb(): Firestore {
  if (typeof window === 'undefined') {
    throw new Error('Firestore only available in browser');
  }

  if (!db) {
    const app = getFirebaseApp();
    try {
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      db = getFirestore(app);
    }
  }
  return db;
}

export function getFirebaseStorage(): FirebaseStorage {
  if (typeof window === 'undefined') {
    throw new Error('Firebase Storage only available in browser');
  }

  if (!storage) {
    storage = getStorage(getFirebaseApp());
  }
  return storage;
}

export function getFirebaseFunctions(): Functions {
  if (typeof window === 'undefined') {
    throw new Error('Firebase Functions only available in browser');
  }

  if (!functions) {
    functions = getFunctions(getFirebaseApp(), 'us-central1'); // Región por defecto
  }
  return functions;
}

export async function getFirebaseAnalytics(): Promise<Analytics | null> {
  if (typeof window === 'undefined') return null;

  if (!analytics) {
    const supported = await isSupported();
    if (supported) {
      analytics = getAnalytics(getFirebaseApp());
    }
  }
  return analytics;
}

// ============================================
// EMULATOR CONNECTION (Development)
// ============================================

export function connectEmulators(): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV !== 'development') return;
  if (process.env.NEXT_PUBLIC_USE_EMULATORS !== 'true') return;

  const host = 'localhost';

  try {
    const authInstance = getFirebaseAuth();
    connectAuthEmulator(authInstance, `http://${host}:9099`, { disableWarnings: true });
  } catch (e) {
    console.warn('[Emulator] Auth connection failed:', e);
  }

  try {
    const dbInstance = getFirestoreDb();
    connectFirestoreEmulator(dbInstance, host, 8080);
  } catch (e) {
    console.warn('[Emulator] Firestore connection failed:', e);
  }

  try {
    const storageInstance = getFirebaseStorage();
    connectStorageEmulator(storageInstance, host, 9199);
  } catch (e) {
    console.warn('[Emulator] Storage connection failed:', e);
  }

  try {
    const functionsInstance = getFirebaseFunctions();
    connectFunctionsEmulator(functionsInstance, host, 5001);
  } catch (e) {
    console.warn('[Emulator] Functions connection failed:', e);
  }

  console.log('[Firebase] Emulators connected');
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export function createCallableFunction<TRequest, TResponse>(name: string) {
  const functionsInstance = getFirebaseFunctions();
  return httpsCallable<TRequest, TResponse>(functionsInstance, name);
}

export function getFirebaseConfig() {
  return { ...firebaseConfig };
}

// ============================================
// EXPORTS
// ============================================

export const firebaseClient = {
  app: getFirebaseApp,
  auth: getFirebaseAuth,
  db: getFirestoreDb,
  storage: getFirebaseStorage,
  functions: getFirebaseFunctions,
  analytics: getFirebaseAnalytics,
  connectEmulators,
  createCallableFunction,
};

export default firebaseClient;