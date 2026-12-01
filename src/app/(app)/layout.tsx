/**
 * Work2Job - Authenticated App Layout
 * Layout principal para áreas autenticadas (dashboards, paneles, etc.)
 * Usa el AppShell compartido para mantener continuidad visual en todo el sistema.
 */

'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Providers } from '@/app/providers';
import { useMultiTenant } from '@/core/context/multi-tenant-context';
import { AppShell } from '@/components/layout/AppShell';
import {
  LayoutDashboard,
  Store,
  Globe,
  Users,
  BarChart,
  Settings,
  LogOut,
  HelpCircle,
  Building2,
  Layers,
  Zap,
} from 'lucide-react';
import { auth } from '@/core/auth/firebase-auth';

// ============================================
// NAVIGATION
// ============================================

const SUPER_ADMIN_NAV = [
  { href: '/super-admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/super-admin/tenants', label: 'Negocios', icon: Building2 },
  { href: '/super-admin/sites', label: 'Sitios Web', icon: Globe },
  { href: '/super-admin/templates', label: 'Plantillas', icon: Layers },
  { href: '/super-admin/modules', label: 'Módulos SaaS', icon: Zap },
  { href: '/super-admin/deliveries', label: 'Entregas', icon: Store },
  { href: '/super-admin/analytics', label: 'Analytics', icon: BarChart },
  { href: '/super-admin/settings', label: 'Configuración', icon: Settings },
];

const BUSINESS_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/landing-panel', label: 'Panel Web', icon: Globe },
  { href: '/website-builder', label: 'Editor Web', icon: Globe },
  { href: '/business-panel', label: 'Panel Operativo', icon: Layers },
  { href: '/customers', label: 'Clientes', icon: Users },
  { href: '/analytics', label: 'Reportes', icon: BarChart },
  { href: '/settings', label: 'Configuración', icon: Settings },
];

// ============================================
// CONTENT
// ============================================

function AppLayoutContent({ children }: { children: ReactNode }) {
  const { userProfile, currentTenant, availableTenants, switchTenant, isSuperAdmin } =
    useMultiTenant();
  const router = useRouter();

  const navItems = isSuperAdmin ? SUPER_ADMIN_NAV : BUSINESS_NAV;

  const handleSignOut = async () => {
    await auth.signOut();
    router.push('/auth/login');
  };

  const handleTenantSwitch = async (tenantId: string) => {
    try {
      await switchTenant(tenantId);
      router.refresh();
    } catch (error) {
      console.error('Error switching tenant:', error);
    }
  };

  const tenantSelector =
    availableTenants.length > 1 ? (
      <div>
        <label
          htmlFor="tenant-select"
          className="mb-2 block text-xs font-medium uppercase tracking-wider text-navy-500"
        >
          Negocio actual
        </label>
        <select
          id="tenant-select"
          value={currentTenant?.id || ''}
          onChange={(event) => handleTenantSwitch(event.target.value)}
          className="w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
        >
          {availableTenants.map((tenant) => (
            <option key={tenant.id} value={tenant.id}>
              {tenant.name}
            </option>
          ))}
        </select>
      </div>
    ) : null;

  const sidebarFooter = (
    <>
      <div className="px-3 py-2">
        <p className="truncate text-sm font-medium text-navy-950">
          {userProfile?.displayName || 'Usuario'}
        </p>
        <p className="truncate text-xs text-navy-500">{userProfile?.email}</p>
      </div>
      <div className="mt-2 space-y-1">
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-600 hover:bg-navy-50 hover:text-navy-950"
        >
          <HelpCircle className="h-5 w-5" aria-hidden="true" />
          Ayuda
        </Link>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-600 hover:bg-navy-50 hover:text-navy-950"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
          Cerrar sesión
        </button>
      </div>
    </>
  );

  return (
    <AppShell
      navItems={navItems}
      brandHref={isSuperAdmin ? '/super-admin' : '/dashboard'}
      sidebarTop={tenantSelector}
      sidebarFooter={sidebarFooter}
    >
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <AppLayoutContent>{children}</AppLayoutContent>
    </Providers>
  );
}
