/**
 * Work2Job - Authenticated App Layout
 * Layout principal para áreas autenticadas (dashboards, paneles, etc.)
 */

'use client';

import React, { ReactNode, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Providers } from '@/app/providers';
import { useMultiTenant } from '@/core/context/multi-tenant-context';
import { cn } from '@/core/design-system';
import {
  LayoutDashboard,
  Store,
  Globe,
  Users,
  BarChart,
  Settings,
  LogOut,
  Menu,
  X,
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
  { href: '/website-builder', label: 'Editor Web', icon: Globe },
  { href: '/business-panel', label: 'Panel Operativo', icon: Layers },
  { href: '/customers', label: 'Clientes', icon: Users },
  { href: '/analytics', label: 'Reportes', icon: BarChart },
  { href: '/settings', label: 'Configuración', icon: Settings },
];

// ============================================
// SIDEBAR
// ============================================

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { userProfile, currentTenant, availableTenants, switchTenant, isSuperAdmin } = useMultiTenant();
  const router = useRouter();
  const pathname = usePathname();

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

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-navy-100 transform transition-transform duration-fast lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Navegación principal"
      >
        <div className="flex flex-col h-full">
          <div className="flex h-16 items-center justify-between px-4 border-b border-navy-100">
            <Link href={isSuperAdmin ? '/super-admin' : '/dashboard'} className="flex items-center gap-2 text-navy-950 font-bold text-xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-950 text-[10px] font-black text-white">W2</span>
              <span>Work2Job</span>
            </Link>
            <button
              className="lg:hidden p-2 rounded-lg text-navy-500 hover:bg-navy-50"
              onClick={onClose}
              aria-label="Cerrar menú"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {availableTenants.length > 1 && (
            <div className="p-4 border-b border-navy-100">
              <label htmlFor="tenant-select" className="block text-xs font-medium text-navy-500 uppercase tracking-wider mb-2">
                Negocio actual
              </label>
              <select
                id="tenant-select"
                value={currentTenant?.id || ''}
                onChange={(e) => handleTenantSwitch(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-navy-200 rounded-lg text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
              >
                {availableTenants.map(tenant => (
                  <option key={tenant.id} value={tenant.id}>{tenant.name}</option>
                ))}
              </select>
            </div>
          )}

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto" aria-label="Menú de navegación">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href + '/'));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive ? 'bg-navy-50 text-navy-950' : 'text-navy-600 hover:bg-navy-50 hover:text-navy-950'
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-navy-100">
            <div className="px-3 py-2">
              <p className="text-sm font-medium text-navy-950 truncate">{userProfile?.displayName || 'Usuario'}</p>
              <p className="text-xs text-navy-500 truncate">{userProfile?.email}</p>
            </div>
            <div className="mt-2 space-y-1">
              <Link
                href="/profile"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-navy-600 hover:bg-navy-50 hover:text-navy-950"
              >
                <HelpCircle className="w-5 h-5" aria-hidden="true" />
                Ayuda
              </Link>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-navy-600 hover:bg-navy-50 hover:text-navy-950"
              >
                <LogOut className="w-5 h-5" aria-hidden="true" />
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

// ============================================
// CONTENT
// ============================================

function AppLayoutContent({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-navy-50 flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-navy-100 lg:hidden">
          <div className="flex h-full items-center justify-between px-4">
            <button
              className="p-2 rounded-lg text-navy-500 hover:bg-navy-50"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="flex items-center gap-2 text-navy-950 font-bold text-xl">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-950 text-[10px] font-black text-white">W2</span> Work2Job
            </span>
            <div className="w-10" />
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6 lg:pl-8" id="main-content" role="main">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <AppLayoutContent>{children}</AppLayoutContent>
    </Providers>
  );
}
