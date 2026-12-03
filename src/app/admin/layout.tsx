/**
 * Work2Job - Admin Layout
 * Layout independiente del panel de administración.
 * Usa el AppShell compartido para mantener la misma continuidad visual del sistema.
 */

'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import {
  LayoutDashboard,
  PanelsTopLeft,
  Building2,
  Globe,
  ExternalLink,
  Settings,
  ShieldOff,
} from 'lucide-react';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/paneles', label: 'Paneles y precios', icon: PanelsTopLeft, exact: false },
  { href: '/admin/negocios', label: 'Negocios', icon: Building2, exact: false },
  { href: '/admin/sitios', label: 'Sitios web', icon: Globe, exact: false },
  { href: '/admin/configuracion', label: 'Configuración', icon: Settings, exact: false },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const sidebarFooter = (
    <>
      <div className="flex items-start gap-2 rounded-lg bg-white/10 p-3 text-xs text-navy-200">
        <ShieldOff className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
        <span>Acceso sin autenticación. Se protegerá más adelante.</span>
      </div>
      <Link
        href="/"
        className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-200 hover:bg-white/10 hover:text-white"
      >
        <ExternalLink className="h-5 w-5" aria-hidden="true" />
        Ir al sitio
      </Link>
    </>
  );

  return (
    <AppShell
      navItems={ADMIN_NAV}
      brandHref="/admin"
      brandBadge="Admin"
      navAriaLabel="Navegación de administración"
      sidebarFooter={sidebarFooter}
    >
      {children}
    </AppShell>
  );
}
