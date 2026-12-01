/**
 * Work2Job - Firebase Authentication Core
 * Cliente-side auth utilities, guards, and helpers
 */

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  updateEmail,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  onAuthStateChanged,
  User,
  UserCredential,
  AuthError,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
  ActionCodeSettings,
  confirmPasswordReset,
  applyActionCode,
  checkActionCode,
  verifyBeforeUpdateEmail,
  deleteUser,
  getIdToken,
  getIdTokenResult as firebaseGetIdTokenResult,
} from 'firebase/auth';
import { firebaseClient } from '@/firebase/config/firebase';
import type { UserProfile, UserRole, Tenant } from '@/types';

// ============================================
// AUTH INSTANCE
// ============================================

let authInstance: ReturnType<typeof getAuth> | null = null;

export function getAuthInstance() {
  if (!authInstance) {
    authInstance = firebaseClient.auth();
  }
  return authInstance;
}

// ============================================
// PERSISTENCE
// ============================================

export type PersistenceType = 'local' | 'session' | 'none';

export async function setAuthPersistence(type: PersistenceType = 'local') {
  const auth = getAuthInstance();
  const persistenceMap = {
    local: browserLocalPersistence,
    session: browserSessionPersistence,
    none: inMemoryPersistence,
  };
  await setPersistence(auth, persistenceMap[type]);
}

// ============================================
// AUTH STATE OBSERVER
// ============================================

export type AuthStateCallback = (user: User | null) => void;

export function onAuthStateChange(callback: AuthStateCallback) {
  const auth = getAuthInstance();
  return onAuthStateChanged(auth, callback);
}

export function getCurrentUser(): User | null {
  const auth = getAuthInstance();
  return auth.currentUser;
}

// ============================================
// SIGN IN / UP METHODS
// ============================================

export async function signInWithEmail(email: string, password: string, persistence: PersistenceType = 'local'): Promise<UserCredential> {
  await setAuthPersistence(persistence);
  const auth = getAuthInstance();
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(email: string, password: string, displayName: string): Promise<UserCredential> {
  const auth = getAuthInstance();
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  if (credential.user) {
    await updateProfile(credential.user, { displayName });
    await sendEmailVerification(credential.user);
  }
  return credential;
}

export async function signInWithGoogle(persistence: PersistenceType = 'local'): Promise<UserCredential> {
  await setAuthPersistence(persistence);
  const auth = getAuthInstance();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, provider);
}

export async function signOutUser(): Promise<void> {
  const auth = getAuthInstance();
  return signOut(auth);
}

// ============================================
// PASSWORD MANAGEMENT
// ============================================

export async function sendPasswordReset(email: string, actionCodeSettings?: ActionCodeSettings): Promise<void> {
  const auth = getAuthInstance();
  return sendPasswordResetEmail(auth, email, actionCodeSettings);
}

export async function confirmPasswordResetWithCode(code: string, newPassword: string): Promise<void> {
  const auth = getAuthInstance();
  return confirmPasswordReset(auth, code, newPassword);
}

export async function verifyPasswordResetCode(code: string): Promise<string> {
  const auth = getAuthInstance();
  const info = await checkActionCode(auth, code);
  return (info as { email?: string }).email ?? '';
}

export async function applyPasswordReset(code: string): Promise<void> {
  const auth = getAuthInstance();
  return applyActionCode(auth, code);
}

// ============================================
// EMAIL MANAGEMENT
// ============================================

export async function updateUserEmail(newEmail: string, actionCodeSettings?: ActionCodeSettings): Promise<void> {
  const auth = getAuthInstance();
  const user = auth.currentUser;
  if (!user) throw new Error('No user signed in');
  return verifyBeforeUpdateEmail(user, newEmail, actionCodeSettings);
}

export async function updateUserPassword(currentPassword: string, newPassword: string): Promise<void> {
  const auth = getAuthInstance();
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('No user signed in');
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  return updatePassword(user, newPassword);
}

export async function updateUserProfile(data: { displayName?: string; photoURL?: string }): Promise<void> {
  const auth = getAuthInstance();
  const user = auth.currentUser;
  if (!user) throw new Error('No user signed in');
  return updateProfile(user, data);
}

export async function sendVerificationEmail(actionCodeSettings?: ActionCodeSettings): Promise<void> {
  const auth = getAuthInstance();
  const user = auth.currentUser;
  if (!user) throw new Error('No user signed in');
  return sendEmailVerification(user, actionCodeSettings);
}

// ============================================
// TOKEN MANAGEMENT
// ============================================

export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  const auth = getAuthInstance();
  const user = auth.currentUser;
  if (!user) return null;
  return getIdToken(user, forceRefresh);
}

export async function getIdTokenResult(forceRefresh = false) {
  const auth = getAuthInstance();
  const user = auth.currentUser;
  if (!user) return null;
  return firebaseGetIdTokenResult(user, forceRefresh);
}

export async function getCustomClaims(): Promise<Record<string, unknown> | null> {
  const result = await getIdTokenResult(true);
  return result?.claims ?? null;
}

// ============================================
// USER DELETION
// ============================================

export async function deleteCurrentUser(): Promise<void> {
  const auth = getAuthInstance();
  const user = auth.currentUser;
  if (!user) throw new Error('No user signed in');
  return deleteUser(user);
}

// ============================================
// ERROR HANDLING
// ============================================

export function getAuthErrorMessage(error: AuthError): string {
  const messages: Record<string, string> = {
    'auth/user-not-found': 'No existe una cuenta con este correo electrónico.',
    'auth/wrong-password': 'Contraseña incorrecta.',
    'auth/invalid-email': 'El correo electrónico no es válido.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/email-already-in-use': 'Ya existe una cuenta con este correo electrónico.',
    'auth/operation-not-allowed': 'Este método de inicio de sesión no está habilitado.',
    'auth/too-many-requests': 'Demasiados intentos fallidos. Intenta más tarde.',
    'auth/popup-closed-by-user': 'La ventana de inicio de sesión fue cerrada.',
    'auth/cancelled-popup-request': 'Se canceló la solicitud de inicio de sesión.',
    'auth/network-request-failed': 'Error de conexión. Verifica tu internet.',
    'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
    'auth/requires-recent-login': 'Por seguridad, vuelve a iniciar sesión para continuar.',
    'auth/invalid-credential': 'Credenciales inválidas.',
    'auth/missing-email': 'El correo electrónico es requerido.',
    'auth/invalid-verification-code': 'Código de verificación inválido o expirado.',
    'auth/invalid-action-code': 'El enlace de acción es inválido o ha expirado.',
    'auth/expired-action-code': 'El enlace de acción ha expirado.',
  };
  return messages[error.code] || `Error de autenticación: ${error.message}`;
}

export function isAuthError(error: unknown): error is AuthError {
  return error instanceof Error && 'code' in error && (error as AuthError).code.startsWith('auth/');
}

// ============================================
// ROLE & PERMISSION HELPERS
// ============================================

export function hasRole(user: User | null, roles: UserRole | UserRole[]): boolean {
  if (!user) return false;
  const claims = (user as any).customClaims ?? {};
  const userRole = claims.role as UserRole | undefined;
  if (!userRole) return false;
  const roleArray = Array.isArray(roles) ? roles : [roles];
  return roleArray.includes(userRole);
}

export function getUserRole(user: User | null): UserRole | null {
  if (!user) return null;
  const claims = (user as any).customClaims ?? {};
  return (claims.role as UserRole) ?? null;
}

export function getUserTenantId(user: User | null): string | null {
  if (!user) return null;
  const claims = (user as any).customClaims ?? {};
  return claims.tenantId ?? null;
}

export function getUserPermissions(user: User | null): string[] {
  if (!user) return [];
  const claims = (user as any).customClaims ?? {};
  return claims.permissions ?? [];
}

export function hasPermission(user: User | null, permission: string): boolean {
  return getUserPermissions(user).includes(permission);
}

export function hasAnyPermission(user: User | null, permissions: string[]): boolean {
  const userPerms = getUserPermissions(user);
  return permissions.some(p => userPerms.includes(p));
}

export function hasAllPermissions(user: User | null, permissions: string[]): boolean {
  const userPerms = getUserPermissions(user);
  return permissions.every(p => userPerms.includes(p));
}

// ============================================
// TENANT CONTEXT HELPERS
// ============================================

export interface TenantContext {
  tenantId: string;
  tenant?: Tenant;
  role: UserRole;
  permissions: string[];
  isSuperAdmin: boolean;
  isOwner: boolean;
}

export function createTenantContext(
  user: User,
  tenantId: string,
  tenant?: Tenant
): TenantContext {
  const role = getUserRole(user) ?? 'customer';
  const permissions = getUserPermissions(user);
  const isSuperAdmin = role === 'super_admin';
  const isOwner = tenant?.ownerId === user.uid;

  return {
    tenantId,
    tenant,
    role,
    permissions,
    isSuperAdmin,
    isOwner,
  };
}

// ============================================
// EXPORTS
// ============================================

export const auth = {
  getInstance: getAuthInstance,
  setPersistence: setAuthPersistence,
  onStateChange: onAuthStateChange,
  getCurrentUser,
  signInWithEmail,
  signUpWithEmail,
  signInWithGoogle,
  signOut: signOutUser,
  sendPasswordReset,
  confirmPasswordReset: confirmPasswordResetWithCode,
  verifyPasswordResetCode,
  applyPasswordReset,
  updateEmail: updateUserEmail,
  updatePassword: updateUserPassword,
  updateProfile: updateUserProfile,
  sendVerificationEmail,
  getAccessToken,
  getIdTokenResult,
  getCustomClaims,
  deleteUser: deleteCurrentUser,
  getErrorMessage: getAuthErrorMessage,
  isAuthError,
  hasRole,
  getUserRole,
  getUserTenantId,
  getUserPermissions,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  createTenantContext,
};

export default auth;