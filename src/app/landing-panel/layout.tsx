/**
 * Work2Job - Landing Panel Layout
 * Panel de demostración, independiente y sin autenticación.
 * Usa el AppShell compartido para mantener la misma continuidad visual.
 */

'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import { useDemoLandingBusiness } from '@/core/demo/landing-demo';
import {
  Home,
  Store,
  CreditCard,
  LayoutTemplate,
  BarChart3,
  ArrowLeft,
  ExternalLink,
  FlaskConical,
} from 'lucide-react';

const LANDING_NAV = [
  { href: '/landing-panel', label: 'Inicio', icon: Home, exact: true },
  { href: '/landing-panel/negocio', label: 'Mi negocio', icon: Store, exact: false },
  { href: '/landing-panel/analitica', label: 'Analítica', icon: BarChart3, exact: false },
  { href: '/landing-panel/suscripcion', label: 'Suscripción', icon: CreditCard, exact: false },
  { href: '/landing-panel/editor', label: 'Editor web', icon: LayoutTemplate, exact: false },
];

export default function LandingPanelLayout({ children }: { children: ReactNode }) {
  const { business } = useDemoLandingBusiness();

  const sidebarTop = (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-navy-500">Negocio</p>
      <p className="mt-1 truncate text-sm font-semibold text-navy-950">{business.name}</p>
      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
        <FlaskConical className="h-3 w-3" aria-hidden="true" />
        Demo
      </span>
    </div>
  );

  const sidebarFooter = (
    <>
      <div className="rounded-lg bg-navy-50 p-3 text-xs text-navy-600">
        Versión de muestra. Los datos se guardan solo en este navegador.
      </div>
      <div className="mt-2 space-y-1">
        <Link
          href="/admin/paneles"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-600 hover:bg-navy-50 hover:text-navy-950"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Volver al admin
        </Link>
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-600 hover:bg-navy-50 hover:text-navy-950"
        >
          <ExternalLink className="h-5 w-5" aria-hidden="true" />
          Ir al sitio
        </Link>
      </div>
    </>
  );

  return (
    <AppShell
      navItems={LANDING_NAV}
      brandHref="/landing-panel"
      brandBadge="Demo"
      navAriaLabel="Navegación del panel Landing"
      sidebarTop={sidebarTop}
      sidebarFooter={sidebarFooter}
    >
      {children}
    </AppShell>
  );
}
