/**
 * Work2Job - Route Guards & Role-Based Access Control
 * Componentes y hooks para proteger rutas por rol y tenant
 */

'use client';

import React, { ReactNode, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useMultiTenant, useUserProfile } from '@/core/context/multi-tenant-context';
import type { UserRole } from '@/types';

// ============================================
// TYPES
// ============================================

interface GuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  redirectTo?: string;
}

interface RoleGuardProps extends GuardProps {
  allowedRoles: UserRole | UserRole[];
  requireAll?: boolean;
}

interface PermissionGuardProps extends GuardProps {
  requiredPermissions: string | string[];
  requireAll?: boolean;
  tenantId?: string;
}

interface TenantGuardProps extends GuardProps {
  requireTenant?: boolean;
  allowedStatus?: string[];
}

interface OwnerGuardProps extends GuardProps {
  tenantId?: string;
}

interface SuperAdminGuardProps extends GuardProps {}

// ============================================
// BASE GUARD HOOK
// ============================================

function useGuardCheck() {
  const router = useRouter();
  const pathname = usePathname();
  const { loading, user, userProfile } = useMultiTenant();

  const checkAndRedirect = useCallback((
    condition: boolean,
    redirectTo: string = '/auth/login',
    replace = true
  ) => {
    if (!loading && !condition) {
      const redirectUrl = `${redirectTo}?redirect=${encodeURIComponent(pathname)}`;
      router.push(redirectUrl);
      return false;
    }
    return true;
  }, [loading, router, pathname]);

  return { loading, user, userProfile, checkAndRedirect };
}

// ============================================
// AUTH GUARD - Requiere usuario autenticado
// ============================================

interface AuthGuardProps extends GuardProps {}

export function AuthGuard({ children, fallback, redirectTo = '/auth/login' }: AuthGuardProps) {
  const { loading, user, checkAndRedirect } = useGuardCheck();

  if (loading) {
    return <>{fallback ?? null}</>;
  }

  const isAuthenticated = checkAndRedirect(!!user, redirectTo);
  if (!isAuthenticated) return null;

  return <>{children}</>;
}

// ============================================
// ROLE GUARD - Requiere rol específico(s)
// ============================================

export function RoleGuard({
  children,
  fallback,
  redirectTo = '/unauthorized',
  allowedRoles,
  requireAll = false,
}: RoleGuardProps) {
  const { loading, userProfile, checkAndRedirect } = useGuardCheck();
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  if (loading) {
    return <>{fallback ?? null}</>;
  }

  const hasRole = userProfile && roles.some(role => userProfile.role === role);
  const condition = requireAll ? roles.every(r => userProfile?.role === r) : Boolean(hasRole);

  const isAuthorized = checkAndRedirect(condition, redirectTo);
  if (!isAuthorized) return null;

  return <>{children}</>;
}

// ============================================
// PERMISSION GUARD - Requiere permiso(s) específico(s)
// ============================================

export function PermissionGuard({
  children,
  fallback,
  redirectTo = '/unauthorized',
  requiredPermissions,
  requireAll = false,
  tenantId,
}: PermissionGuardProps) {
  const { loading, userProfile, checkAndRedirect, hasPermission, hasAnyPermission, hasAllPermissions } = useMultiTenant();
  const permissions = Array.isArray(requiredPermissions) ? requiredPermissions : [requiredPermissions];

  if (loading) {
    return <>{fallback ?? null}</>;
  }

  let condition = false;
  if (userProfile) {
    if (requireAll) {
      condition = hasAllPermissions(permissions);
    } else {
      condition = hasAnyPermission(permissions);
    }
  }

  const isAuthorized = checkAndRedirect(condition, redirectTo);
  if (!isAuthorized) return null;

  return <>{children}</>;
}

// ============================================
// TENANT GUARD - Requiere tenant activo
// ============================================

export function TenantGuard({
  children,
  fallback,
  redirectTo = '/dashboard',
  requireTenant = true,
  allowedStatus = ['active'],
}: TenantGuardProps) {
  const { loading, currentTenant, currentTenantId, checkAndRedirect } = useMultiTenant();

  if (loading) {
    return <>{fallback ?? null}</>;
  }

  const hasTenant = !!currentTenantId && !!currentTenant;
  const statusOk = currentTenant ? allowedStatus.includes(currentTenant.status) : false;
  const condition = !requireTenant || (hasTenant && statusOk);

  const redirect = requireTenant && !hasTenant ? '/onboarding' :
                   requireTenant && hasTenant && !statusOk ? '/tenant/suspended' :
                   redirectTo;

  const isAuthorized = checkAndRedirect(condition, redirect);
  if (!isAuthorized) return null;

  return <>{children}</>;
}

// ============================================
// OWNER GUARD - Requiere ser owner del tenant
// ============================================

export function OwnerGuard({
  children,
  fallback,
  redirectTo = '/unauthorized',
  tenantId,
}: OwnerGuardProps) {
  const { loading, user, currentTenant, isTenantOwner, checkAndRedirect } = useMultiTenant();
  const targetTenantId = tenantId ?? currentTenant?.id;

  if (loading) {
    return <>{fallback ?? null}</>;
  }

  const condition = targetTenantId ? isTenantOwner(targetTenantId) : false;

  const isAuthorized = checkAndRedirect(condition, redirectTo);
  if (!isAuthorized) return null;

  return <>{children}</>;
}

// ============================================
// SUPER ADMIN GUARD - Requiere ser Super Admin
// ============================================

export function SuperAdminGuard({
  children,
  fallback,
  redirectTo = '/unauthorized',
}: SuperAdminGuardProps) {
  const { loading, isSuperAdmin, checkAndRedirect } = useMultiTenant();

  if (loading) {
    return <>{fallback ?? null}</>;
  }

  const isAuthorized = checkAndRedirect(isSuperAdmin, redirectTo);
  if (!isAuthorized) return null;

  return <>{children}</>;
}

// ============================================
// BUSINESS STAFF GUARD - Owner, Admin, Manager, Staff
// ============================================

export function BusinessStaffGuard({
  children,
  fallback,
  redirectTo = '/unauthorized',
}: GuardProps) {
  const { loading, userProfile, checkAndRedirect } = useMultiTenant();

  if (loading) {
    return <>{fallback ?? null}</>;
  }

  const businessRoles: UserRole[] = ['super_admin', 'business_owner', 'business_staff'];
  const condition = userProfile ? businessRoles.includes(userProfile.role) : false;

  const isAuthorized = checkAndRedirect(condition, redirectTo);
  if (!isAuthorized) return null;

  return <>{children}</>;
}

// ============================================
// COMPOSITE GUARDS
// ============================================

export function AuthenticatedTenantGuard({
  children,
  fallback,
}: GuardProps) {
  return (
    <AuthGuard fallback={fallback}>
      <TenantGuard fallback={fallback}>
        {children}
      </TenantGuard>
    </AuthGuard>
  );
}

export function AdminTenantGuard({
  children,
  fallback,
}: GuardProps) {
  return (
    <AuthGuard fallback={fallback}>
      <TenantGuard fallback={fallback}>
        <RoleGuard allowedRoles={['super_admin', 'business_owner']} fallback={fallback}>
          {children}
        </RoleGuard>
      </TenantGuard>
    </AuthGuard>
  );
}

export function StaffTenantGuard({
  children,
  fallback,
}: GuardProps) {
  return (
    <AuthGuard fallback={fallback}>
      <TenantGuard fallback={fallback}>
        <BusinessStaffGuard fallback={fallback}>
          {children}
        </BusinessStaffGuard>
      </TenantGuard>
    </AuthGuard>
  );
}

// ============================================
// HOOKS PARA USO EN COMPONENTES
// ============================================

export function useRoleGuard(allowedRoles: UserRole | UserRole[], redirectTo = '/unauthorized') {
  const { userProfile } = useMultiTenant();
  const router = useRouter();
  const pathname = usePathname();

  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const hasAccess = userProfile ? roles.includes(userProfile.role) : false;

  useEffect(() => {
    if (userProfile && !hasAccess) {
      router.push(`${redirectTo}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [userProfile, hasAccess, router, pathname, redirectTo]);

  return hasAccess;
}

export function usePermissionGuard(
  permissions: string | string[],
  requireAll = false,
  redirectTo = '/unauthorized'
) {
  const { userProfile, hasPermission, hasAnyPermission, hasAllPermissions } = useMultiTenant();
  const router = useRouter();
  const pathname = usePathname();

  const perms = Array.isArray(permissions) ? permissions : [permissions];
  const hasAccess = userProfile
    ? (requireAll ? hasAllPermissions(perms) : hasAnyPermission(perms))
    : false;

  useEffect(() => {
    if (userProfile && !hasAccess) {
      router.push(`${redirectTo}?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [userProfile, hasAccess, router, pathname, redirectTo]);

  return hasAccess;
}

export function useTenantAccess(tenantId: string) {
  const { userProfile, isSuperAdmin } = useMultiTenant();

  if (isSuperAdmin) return true;
  if (!userProfile) return false;

  return userProfile.tenantId === tenantId;
}

export function useTenantManagement(tenantId?: string) {
  const { currentTenant, isSuperAdmin, isTenantOwner, userProfile } = useMultiTenant();
  const targetTenant = tenantId ? { id: tenantId } as any : currentTenant;

  const canManage = isSuperAdmin ||
    (targetTenant && isTenantOwner(targetTenant.id)) ||
    (userProfile?.permissions.includes('manage_tenant' as never) && userProfile.tenantId === targetTenant?.id);

  const canDelete = isSuperAdmin || (targetTenant && isTenantOwner(targetTenant.id));

  const canInvite = canManage;

  const canConfigure = canManage;

  return { canManage, canDelete, canInvite, canConfigure };
}

// ============================================
// HIGHER-ORDER COMPONENTS (HOC)
// ============================================

export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  redirectTo = '/auth/login'
) {
  return function WithAuthComponent(props: P) {
    return (
      <AuthGuard redirectTo={redirectTo}>
        <Component {...props} />
      </AuthGuard>
    );
  };
}

export function withRole<P extends object>(
  Component: React.ComponentType<P>,
  allowedRoles: UserRole | UserRole[],
  redirectTo = '/unauthorized'
) {
  return function WithRoleComponent(props: P) {
    return (
      <RoleGuard allowedRoles={allowedRoles} redirectTo={redirectTo}>
        <Component {...props} />
      </RoleGuard>
    );
  };
}

export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permissions: string | string[],
  requireAll = false,
  redirectTo = '/unauthorized'
) {
  return function WithPermissionComponent(props: P) {
    return (
      <PermissionGuard requiredPermissions={permissions} requireAll={requireAll} redirectTo={redirectTo}>
        <Component {...props} />
      </PermissionGuard>
    );
  };
}

export function withTenant<P extends object>(Component: React.ComponentType<P>) {
  return function WithTenantComponent(props: P) {
    return (
      <TenantGuard>
        <Component {...props} />
      </TenantGuard>
    );
  };
}

// ============================================
// UTILITY: RENDER PROP PATTERNS
// ============================================

interface AuthGuardRenderProps {
  isAuthenticated: boolean;
  loading: boolean;
  user: any;
}

export function AuthGuardRender({
  children,
  fallback,
}: {
  children: (props: AuthGuardRenderProps) => ReactNode;
  fallback?: ReactNode;
}) {
  const { loading, user } = useMultiTenant();

  if (loading) return <>{fallback ?? null}</>;

  return <>{children({ isAuthenticated: !!user, loading: false, user })}</>;
}

interface RoleGuardRenderProps {
  hasRole: boolean;
  loading: boolean;
  userRole: string | null;
}

export function RoleGuardRender({
  allowedRoles,
  children,
  fallback,
}: {
  allowedRoles: UserRole | UserRole[];
  children: (props: RoleGuardRenderProps) => ReactNode;
  fallback?: ReactNode;
}) {
  const { loading, userProfile } = useMultiTenant();
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

  if (loading) return <>{fallback ?? null}</>;

  return <>{children({ hasRole: userProfile ? roles.includes(userProfile.role) : false, loading: false, userRole: userProfile?.role ?? null })}</>;
}

// ============================================
// EXPORTS
// ============================================

export const guards = {
  AuthGuard,
  RoleGuard,
  PermissionGuard,
  TenantGuard,
  OwnerGuard,
  SuperAdminGuard,
  BusinessStaffGuard,
  AuthenticatedTenantGuard,
  AdminTenantGuard,
  StaffTenantGuard,
  withAuth,
  withRole,
  withPermission,
  withTenant,
  AuthGuardRender,
  RoleGuardRender,
};

export default guards;