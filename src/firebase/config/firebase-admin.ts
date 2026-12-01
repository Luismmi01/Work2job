/**
 * Work2Job - Firebase Admin SDK Configuration
 * Server-side only - never expose to client
 */

import { initializeApp, getApps, getApp, cert, type App } from 'firebase-admin/app';
import { getAuth, type Auth } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage, type Storage } from 'firebase-admin/storage';
import { getFunctions, type Functions } from 'firebase-admin/functions';

// ============================================
// ADMIN SDK CONFIG
// ============================================

const adminConfig = {
  projectId: process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  storageBucket: process.env.FIREBASE_ADMIN_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
} as const;

// Validar configuración en servidor
if (typeof window === 'undefined') {
  const missing = [
    'FIREBASE_ADMIN_PROJECT_ID',
    'FIREBASE_ADMIN_CLIENT_EMAIL',
    'FIREBASE_ADMIN_PRIVATE_KEY',
  ].filter((key) => !process.env[key]);

  if (missing.length > 0 && process.env.NODE_ENV !== 'test') {
    console.warn(`[Firebase Admin] Missing env vars: ${missing.join(', ')}`);
  }
}

// ============================================
// ADMIN SDK INITIALIZATION
// ============================================

let adminApp: App;
let adminAuth: Auth;
let adminDb: Firestore;
let adminStorage: Storage;
let adminFunctions: Functions;

export function getAdminApp(): App {
  if (typeof window !== 'undefined') {
    throw new Error('Firebase Admin only available on server');
  }

  if (getApps().length === 0) {
    if (!adminConfig.projectId || !adminConfig.clientEmail || !adminConfig.privateKey) {
      throw new Error('Firebase Admin credentials not configured');
    }
    adminApp = initializeApp({
      credential: cert({
        projectId: adminConfig.projectId,
        clientEmail: adminConfig.clientEmail,
        privateKey: adminConfig.privateKey,
      }),
      storageBucket: adminConfig.storageBucket,
    });
  } else {
    adminApp = getApp();
  }
  return adminApp;
}

export function getAdminAuth(): Auth {
  if (!adminAuth) {
    adminAuth = getAuth(getAdminApp());
  }
  return adminAuth;
}

export function getAdminDb(): Firestore {
  if (!adminDb) {
    adminDb = getFirestore(getAdminApp());
    // Configurar ajustes de Firestore Admin
    adminDb.settings({
      ignoreUndefinedProperties: true,
    });
  }
  return adminDb;
}

export function getAdminStorage(): Storage {
  if (!adminStorage) {
    adminStorage = getStorage(getAdminApp());
  }
  return adminStorage;
}

export function getAdminFunctions(): Functions {
  if (!adminFunctions) {
    adminFunctions = getFunctions(getAdminApp());
  }
  return adminFunctions;
}

// ============================================
// HELPER FUNCTIONS
// ============================================

export async function verifyIdToken(idToken: string) {
  const auth = getAdminAuth();
  return auth.verifyIdToken(idToken);
}

export async function createCustomToken(uid: string, claims?: Record<string, unknown>) {
  const auth = getAdminAuth();
  return auth.createCustomToken(uid, claims);
}

export async function setCustomUserClaims(uid: string, claims: Record<string, unknown>) {
  const auth = getAdminAuth();
  return auth.setCustomUserClaims(uid, claims);
}

export async function getUserByEmail(email: string) {
  const auth = getAdminAuth();
  return auth.getUserByEmail(email);
}

export async function createUser(userData: {
  email: string;
  password?: string;
  displayName?: string;
  phoneNumber?: string;
  disabled?: boolean;
}) {
  const auth = getAdminAuth();
  return auth.createUser(userData);
}

export async function deleteUser(uid: string) {
  const auth = getAdminAuth();
  return auth.deleteUser(uid);
}

export async function updateUser(uid: string, data: {
  displayName?: string;
  email?: string;
  phoneNumber?: string;
  disabled?: boolean;
  photoURL?: string;
}) {
  const auth = getAdminAuth();
  return auth.updateUser(uid, data);
}

// ============================================
// BATCH OPERATIONS
// ============================================

export function createBatch() {
  const db = getAdminDb();
  return db.batch();
}

export async function commitBatch(batch: FirebaseFirestore.WriteBatch) {
  return batch.commit();
}

// ============================================
// TRANSACTION HELPER
// ============================================

export async function runTransaction<T>(
  updateFunction: (transaction: FirebaseFirestore.Transaction) => Promise<T>
): Promise<T> {
  const db = getAdminDb();
  return db.runTransaction(updateFunction);
}

// ============================================
// FIELD VALUE HELPERS
// ============================================

export const FieldValue = {
  serverTimestamp: () => require('firebase-admin/firestore').FieldValue.serverTimestamp(),
  increment: (n: number) => require('firebase-admin/firestore').FieldValue.increment(n),
  arrayUnion: (...elements: unknown[]) => require('firebase-admin/firestore').FieldValue.arrayUnion(...elements),
  arrayRemove: (...elements: unknown[]) => require('firebase-admin/firestore').FieldValue.arrayRemove(...elements),
  delete: () => require('firebase-admin/firestore').FieldValue.delete(),
  sentinel: () => require('firebase-admin/firestore').FieldValue.sentinel(),
};

// ============================================
// EXPORTS
// ============================================

export const firebaseAdmin = {
  app: getAdminApp,
  auth: getAdminAuth,
  db: getAdminDb,
  storage: getAdminStorage,
  functions: getAdminFunctions,
  verifyIdToken,
  createCustomToken,
  setCustomUserClaims,
  getUserByEmail,
  createUser,
  deleteUser,
  updateUser,
  createBatch,
  commitBatch,
  runTransaction,
  FieldValue,
};

export default firebaseAdmin;