/**
 * Work2Job - Business Panel Layout Template
 *
 * Layout compartido por todos los paneles de negocio. Un panel nuevo solo
 * necesita pasar su configuración (core/panels/panel-template.ts) y el
 * negocio activo; la plantilla aporta sidebar, navegación, aviso de cobro y
 * pantalla de suspensión.
 */

'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/AppShell';
import type { DemoLandingBusiness } from '@/core/demo/landing-demo';
import { formatStoreDate } from '@/core/admin/business-store';
import { WORK2JOB_WEBSITE } from '@/core/demo/landing-demo';
import type { BusinessPanelConfig } from '@/core/panels/panel-template';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CreditCard,
  ExternalLink,
  FlaskConical,
  Globe,
} from 'lucide-react';

export interface BusinessPanelLayoutProps {
  config: BusinessPanelConfig;
  business: DemoLandingBusiness;
  children: ReactNode;
}

function SuspendedScreen({ config, business }: { config: BusinessPanelConfig; business: DemoLandingBusiness }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-50 p-6">
      <div className="w-full max-w-lg rounded-2xl border border-navy-100 bg-white p-8 text-center shadow-sm">
        <div className="flex items-center justify-center gap-2 text-2xl font-bold text-navy-950">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-950 text-xs font-black text-white">
            W2
          </span>
          <span>Work2Job</span>
        </div>
        <p className="mt-2 text-sm font-medium text-navy-600">{WORK2JOB_WEBSITE}</p>

        <div className="mx-auto mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
          <Ban className="h-7 w-7 text-red-600" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-navy-950">Servicio suspendido</h1>
        <p className="mt-2 text-sm text-navy-600">
          El acceso a este panel fue suspendido por falta de pago. El periodo de gracia de 4 días
          después del corte terminó.
        </p>
        <p className="mt-4 rounded-lg border border-navy-200 bg-navy-50 p-3 text-sm text-navy-700">
          Para reactivar el servicio, comunícate con Work2Job o registra tu pago. Mientras tanto,
          no es posible navegar a otras secciones del panel.
        </p>
        <p className="mt-3 text-xs text-navy-500">
          Panel: <strong className="text-navy-700">{config.name}</strong> · {business.name}
        </p>
        <a
          href={`https://${WORK2JOB_WEBSITE}`}
          className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-navy-950 hover:underline"
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          Visitar {WORK2JOB_WEBSITE}
        </a>
      </div>
    </div>
  );
}

export function BusinessPanelLayout({ config, business, children }: BusinessPanelLayoutProps) {
  if (business.billingState.phase === 'suspended') {
    return <SuspendedScreen config={config} business={business} />;
  }

  const navItems = config.nav.map(({ href, label, icon, exact }) => ({
    href,
    label,
    icon,
    exact,
  }));

  const sidebarTop = (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-navy-300">Negocio</p>
      <p className="mt-1 truncate text-sm font-semibold text-white">{business.name}</p>
      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">
        <FlaskConical className="h-3 w-3" aria-hidden="true" />
        Demo
      </span>
      <p className="mt-3 truncate text-[11px] text-navy-300">{config.name}</p>
    </div>
  );

  const sidebarFooter = (
    <>
      <div className="rounded-lg bg-white/10 p-3 text-xs text-navy-200">
        Versión de muestra. Los datos se guardan solo en este navegador.
      </div>
      <div className="mt-2 space-y-1">
        <Link
          href="/admin/paneles"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-200 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Volver al admin
        </Link>
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-navy-200 hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-5 w-5" aria-hidden="true" />
          Ir al sitio
        </Link>
      </div>
    </>
  );

  return (
    <AppShell
      navItems={navItems}
      brandHref={config.routes.home}
      brandBadge="Demo"
      navAriaLabel={`Navegación del ${config.name}`}
      sidebarTop={sidebarTop}
      sidebarFooter={sidebarFooter}
    >
      {business.billingState.phase === 'warning' && (
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
            <p>
              <strong>Tu pago está pendiente.</strong> El corte fue el{' '}
              {formatStoreDate(business.billingState.cutoffDate)}. El servicio se suspenderá el{' '}
              {formatStoreDate(business.billingState.suspensionDate)} (4 días después del corte).
            </p>
          </div>
          <Link
            href={config.routes.payments}
            className="inline-flex w-fit flex-shrink-0 items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-700"
          >
            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
            Pagar ahora
          </Link>
        </div>
      )}
      {children}
    </AppShell>
  );
}

export default BusinessPanelLayout;
