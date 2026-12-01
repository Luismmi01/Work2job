/**
 * Work2Job - Multi-Tenant Context
 * React Context for tenant-aware state management
 */

'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import { User } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';
import { firebaseClient } from '@/firebase/config/firebase';
import { auth } from '@/core/auth/firebase-auth';
import type { Tenant, UserProfile, UserRole } from '@/types';
import type { TenantContext } from '@/core/auth/firebase-auth';

// ============================================
// TYPES
// ============================================

interface MultiTenantContextValue {
  // Auth state
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  authError: Error | null;

  // Tenant state
  currentTenant: Tenant | null;
  currentTenantId: string | null;
  availableTenants: Tenant[];
  tenantContext: TenantContext | null;

  // Actions
  setCurrentTenant: (tenantId: string) => Promise<void>;
  switchTenant: (tenantId: string) => Promise<void>;
  refreshTenant: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
  checkAndRedirect: (condition: boolean, redirectTo?: string, replace?: boolean) => boolean;

  // Role helpers
  isSuperAdmin: boolean;
  isBusinessOwner: boolean;
  isBusinessStaff: boolean;
  isCustomer: boolean;
  hasRole: (roles: UserRole | UserRole[]) => boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;

  // Tenant management
  canManageCurrentTenant: boolean;
  canManageTenant: (tenantId: string) => boolean;
  isTenantOwner: (tenantId: string) => boolean;
}

type MultiTenantContextType = MultiTenantContextValue | undefined;

const MultiTenantContext = createContext<MultiTenantContextType>(undefined);

// ============================================
// PROVIDER
// ============================================

interface MultiTenantProviderProps {
  children: ReactNode;
  autoFetchProfile?: boolean;
  autoFetchTenants?: boolean;
}

export function MultiTenantProvider({
  children,
  autoFetchProfile = true,
  autoFetchTenants = true,
}: MultiTenantProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentTenant, setCurrentTenantState] = useState<Tenant | null>(null);
  const [currentTenantId, setCurrentTenantId] = useState<string | null>(null);
  const [availableTenants, setAvailableTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<Error | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  // ============================================
  // AUTH STATE LISTENER
  // ============================================

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    const unsubscribe = auth.onStateChange(async (firebaseUser) => {
      if (!mounted) return;

      setUser(firebaseUser);
      setAuthError(null);

      if (firebaseUser) {
        try {
          // Obtener token con custom claims
          const tokenResult = await auth.getIdTokenResult(true);
          const claims = tokenResult?.claims ?? {};

          // Crear perfil básico desde claims
          const profile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email ?? '',
            displayName: firebaseUser.displayName ?? '',
            photoURL: firebaseUser.photoURL ?? undefined,
            phoneNumber: firebaseUser.phoneNumber ?? undefined,
            role: claims.role as UserRole ?? 'customer',
            tenantId: claims.tenantId as string ?? undefined,
            permissions: (claims.permissions as UserProfile['permissions']) ?? [],
            preferences: {
              language: 'es',
              timezone: 'America/Mexico_City',
              theme: 'light',
              notifications: { email: true, push: true, inApp: true },
              dashboard: { defaultView: 'overview', compactMode: false },
            },
            lastLoginAt: new Date() as any,
            createdAt: new Date(firebaseUser.metadata.creationTime ?? Date.now()) as any,
            updatedAt: new Date() as any,
            isActive: true,
            emailVerified: firebaseUser.emailVerified,
          };

          setUserProfile(profile);

          // Fetch tenant si hay tenantId en claims
          if (claims.tenantId && autoFetchTenants) {
            await fetchTenant(claims.tenantId as string);
          }

          // Fetch todos los tenants del usuario
          if (autoFetchTenants) {
            await fetchUserTenants(firebaseUser.uid);
          }
        } catch (error) {
          console.error('[MultiTenant] Error loading user profile:', error);
          setAuthError(error as Error);
        }
      } else {
        // Usuario deslogueado
        setUserProfile(null);
        setCurrentTenantState(null);
        setCurrentTenantId(null);
        setAvailableTenants([]);
      }

      setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [autoFetchTenants]);

  // ============================================
  // DATA FETCHING
  // ============================================

  const fetchTenant = useCallback(async (tenantId: string) => {
    try {
      const db = firebaseClient.db();
      const { doc, getDoc } = await import('firebase/firestore');
      const tenantRef = doc(db, 'tenants', tenantId);
      const tenantSnap = await getDoc(tenantRef);

      if (tenantSnap.exists()) {
        const tenantData = tenantSnap.data() as Tenant;
        setCurrentTenantState(tenantData);
        setCurrentTenantId(tenantId);
      }
    } catch (error) {
      console.error('[MultiTenant] Error fetching tenant:', error);
    }
  }, []);

  const fetchUserTenants = useCallback(async (uid: string) => {
    try {
      const db = firebaseClient.db();
      const { collection, query, where, getDocs } = await import('firebase/firestore');

      // Buscar tenants donde el usuario es owner
      const ownerQuery = query(
        collection(db, 'tenants'),
        where('ownerId', '==', uid)
      );

      // Buscar tenants donde el usuario tiene acceso (staff)
      // Nota: Esto requeriría un índice compuesto o consulta en subcolección
      // Por simplicidad, solo traemos los del owner

      const ownerSnap = await getDocs(ownerQuery);

      const tenants: Tenant[] = [];
      ownerSnap.forEach(doc => tenants.push({ id: doc.id, ...doc.data() } as Tenant));

      setAvailableTenants(tenants);

      // Si no hay currentTenant pero hay tenants disponibles, usar el primero
      if (!currentTenantId && tenants.length > 0) {
        await fetchTenant(tenants[0].id);
      }
    } catch (error) {
      console.error('[MultiTenant] Error fetching user tenants:', error);
    }
  }, [currentTenantId, fetchTenant]);

  // ============================================
  // TENANT SWITCHING
  // ============================================

  const switchTenant = useCallback(async (tenantId: string) => {
    const tenant = availableTenants.find(t => t.id === tenantId);
    if (!tenant) {
      throw new Error(`Tenant ${tenantId} not found in available tenants`);
    }

    // Verificar permisos
    const canAccess = userProfile && (
      userProfile.role === 'super_admin' ||
      userProfile.tenantId === tenantId ||
      userProfile.permissions.includes('manage_tenant' as never)
    );

    if (!canAccess) {
      throw new Error('No tienes acceso a este tenant');
    }

    await fetchTenant(tenantId);

    // Actualizar custom claims en el servidor via Cloud Function
    // Esto se hace para que el token refleje el tenant actual
    try {
      const functions = firebaseClient.functions();
      const { httpsCallable } = await import('firebase/functions');
      const switchTenantFn = httpsCallable(functions, 'switchTenantContext');
      await switchTenantFn({ tenantId });
    } catch (error) {
      console.warn('[MultiTenant] Could not update server context:', error);
    }
  }, [availableTenants, userProfile, fetchTenant]);

  const setCurrentTenant = useCallback(async (tenantId: string) => {
    await switchTenant(tenantId);
  }, [switchTenant]);

  const refreshTenant = useCallback(async () => {
    if (currentTenantId) {
      await fetchTenant(currentTenantId);
    }
  }, [currentTenantId, fetchTenant]);

  const checkAndRedirect = useCallback(
    (condition: boolean, redirectTo: string = '/auth/login', replace = true) => {
      if (!loading && !condition) {
        const redirectUrl = `${redirectTo}?redirect=${encodeURIComponent(pathname ?? '/')}`;
        router.push(redirectUrl);
        return false;
      }
      return true;
    },
    [loading, router, pathname]
  );

  const refreshUserProfile = useCallback(async () => {
    if (user) {
      const tokenResult = await auth.getIdTokenResult(true);
      const claims = tokenResult?.claims ?? {};

      const profile: UserProfile = {
        ...userProfile!,
        role: claims.role as UserRole ?? 'customer',
        tenantId: claims.tenantId as string ?? undefined,
        permissions: (claims.permissions as UserProfile['permissions']) ?? [],
        updatedAt: new Date() as any,
      };

      setUserProfile(profile);
    }
  }, [user, userProfile]);

  // ============================================
  // COMPUTED VALUES
  // ============================================

  const tenantContext = useMemo((): TenantContext | null => {
    if (!user || !currentTenantId || !userProfile) return null;

    return auth.createTenantContext(user, currentTenantId, currentTenant ?? undefined);
  }, [user, currentTenantId, userProfile, currentTenant]);

  const isSuperAdmin = userProfile?.role === 'super_admin';
  const isBusinessOwner = userProfile?.role === 'business_owner';
  const isBusinessStaff = userProfile?.role === 'business_staff';
  const isCustomer = userProfile?.role === 'customer';

  const canManageCurrentTenant =
    tenantContext?.isSuperAdmin === true ||
    tenantContext?.isOwner === true ||
    (userProfile?.permissions.includes('manage_tenant' as never) ?? false);

  const canManageTenant = useCallback((tenantId: string) => {
    if (isSuperAdmin) return true;
    if (!userProfile) return false;
    return userProfile.tenantId === tenantId && userProfile.permissions.includes('manage_tenant' as never);
  }, [isSuperAdmin, userProfile]);

  const isTenantOwner = useCallback((tenantId: string) => {
    if (isSuperAdmin) return true;
    const tenant = availableTenants.find(t => t.id === tenantId);
    return tenant?.ownerId === user?.uid;
  }, [isSuperAdmin, availableTenants, user]);

  // ============================================
  // VALUE
  // ============================================

  const value = useMemo<MultiTenantContextValue>(() => ({
    user,
    userProfile,
    loading,
    authError,
    currentTenant,
    currentTenantId,
    availableTenants,
    tenantContext,
    setCurrentTenant,
    switchTenant,
    refreshTenant,
    refreshUserProfile,
    checkAndRedirect,
    isSuperAdmin,
    isBusinessOwner,
    isBusinessStaff,
    isCustomer,
    hasRole: (roles) => {
      if (!userProfile) return false;
      const list = Array.isArray(roles) ? roles : [roles];
      return list.includes(userProfile.role);
    },
    hasPermission: (permission) =>
      userProfile?.permissions.includes(permission as never) ?? false,
    hasAnyPermission: (permissions) =>
      permissions.some((p) => userProfile?.permissions.includes(p as never)) ?? false,
    hasAllPermissions: (permissions) =>
      permissions.every((p) => userProfile?.permissions.includes(p as never)) ?? false,
    canManageCurrentTenant,
    canManageTenant,
    isTenantOwner,
  }), [
    user,
    userProfile,
    loading,
    authError,
    currentTenant,
    currentTenantId,
    availableTenants,
    tenantContext,
    checkAndRedirect,
    isSuperAdmin,
    isBusinessOwner,
    isBusinessStaff,
    isCustomer,
    canManageCurrentTenant,
    canManageTenant,
    isTenantOwner,
  ]);

  return (
    <MultiTenantContext.Provider value={value}>
      {children}
    </MultiTenantContext.Provider>
  );
}

// ============================================
// HOOK
// ============================================

export function useMultiTenant(): MultiTenantContextValue {
  const context = useContext(MultiTenantContext);
  if (!context) {
    throw new Error('useMultiTenant must be used within a MultiTenantProvider');
  }
  return context;
}

// ============================================
// SPECIALIZED HOOKS
// ============================================

export function useCurrentTenant(): Tenant | null {
  const { currentTenant } = useMultiTenant();
  return currentTenant;
}

export function useTenantId(): string | null {
  const { currentTenantId } = useMultiTenant();
  return currentTenantId;
}

export function useUserProfile(): UserProfile | null {
  const { userProfile } = useMultiTenant();
  return userProfile;
}

export function useUserRole(): UserRole | null {
  const { userProfile } = useMultiTenant();
  return userProfile?.role ?? null;
}

export function usePermissions(): string[] {
  const { userProfile } = useMultiTenant();
  return (userProfile?.permissions ?? []).map((p) => String(p));
}

export function useIsSuperAdmin(): boolean {
  const { isSuperAdmin } = useMultiTenant();
  return isSuperAdmin;
}

export function useCanManageTenant(tenantId?: string): boolean {
  const { canManageCurrentTenant, canManageTenant, currentTenantId } = useMultiTenant();
  if (tenantId) return canManageTenant(tenantId);
  return canManageCurrentTenant;
}

// ============================================
// TENANT-AWARE QUERY HOOK
// ============================================

export function useTenantQuery<T>(
  collectionName: string,
  queryConstraints: any[] = []
) {
  const { currentTenantId } = useMultiTenant();

  // Este hook se usaría con react-query o similar
  // Retorna la clave de query que incluye el tenantId
  return useMemo(() => ({
    queryKey: ['tenant', currentTenantId, collectionName, ...queryConstraints],
    enabled: !!currentTenantId,
  }), [currentTenantId, collectionName, queryConstraints]);
}

export default MultiTenantProvider;