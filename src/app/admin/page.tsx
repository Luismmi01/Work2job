/**
 * Work2Job - Admin Dashboard
 * Resumen del panel de administración: paneles, negocios, sitios y cobros.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { ADMIN_PANELS } from '@/core/admin/panels';
import { usePanelStatuses } from '@/core/admin/panel-status';
import {
  getBillingState,
  formatStoreDate,
  useAdminStore,
} from '@/core/admin/business-store';
import {
  PanelsTopLeft,
  CheckCircle2,
  Clock,
  ArrowRight,
  Layers,
  Building2,
  Globe,
  AlertTriangle,
  CreditCard,
  Settings,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { statuses } = usePanelStatuses();
  const { businesses, websites } = useAdminStore();

  const total = ADMIN_PANELS.length;
  const active = ADMIN_PANELS.filter((panel) => statuses[panel.id] === 'active').length;
  const comingSoon = ADMIN_PANELS.filter((panel) => statuses[panel.id] === 'coming_soon').length;
  const suspended = businesses.filter(
    (business) => getBillingState(business.billing).phase === 'suspended'
  ).length;
  const pendingActivation = businesses.filter(
    (business) => business.accountStatus === 'invited'
  ).length;

  const stats = [
    { label: 'Paneles registrados', value: total, icon: Layers },
    { label: 'Negocios', value: businesses.length, icon: Building2 },
    { label: 'Sitios web', value: websites.length, icon: Globe },
    { label: 'Cuentas por activar', value: pendingActivation, icon: Clock },
  ];

  const quickActions = [
    {
      href: '/admin/negocios',
      label: 'Administrar negocios',
      description: 'Cobros, cortes y accesos de cada negocio.',
      icon: Building2,
    },
    {
      href: '/admin/sitios',
      label: 'Crear página web',
      description: 'Elige panel, hereda un diseño y entrega por correo.',
      icon: Globe,
    },
    {
      href: '/admin/paneles',
      label: 'Precios por panel',
      description: 'Configura el costo mensual y anual de cada panel.',
      icon: CreditCard,
    },
    {
      href: '/admin/configuracion',
      label: 'Configuración',
      description: 'Promociones y precios individuales por negocio.',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Panel de administración</h1>
          <p className="mt-1 text-navy-600">
            Administra paneles, negocios, sitios web y el ciclo de cobro.
          </p>
        </div>
        <Link href="/admin/negocios">
          <span className="inline-flex items-center gap-2 rounded-lg bg-navy-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-800">
            Administrar negocios
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <stat.icon className="h-7 w-7 text-navy-600" aria-hidden="true" />
            <p className="mt-4 text-3xl font-bold text-navy-950">{stat.value}</p>
            <p className="mt-1 text-sm text-navy-600">{stat.label}</p>
          </Card>
        ))}
      </div>

      {suspended > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
          <p>
            <strong>{suspended}</strong> negocio(s) con el servicio suspendido por falta de pago.
            Revisa la sección de negocios para registrar su pago.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action) => (
          <Link key={action.href} href={action.href} className="group">
            <Card className="h-full p-5 transition-shadow hover:shadow-md">
              <action.icon className="h-7 w-7 text-navy-600" aria-hidden="true" />
              <h2 className="mt-4 font-semibold text-navy-950 group-hover:underline">
                {action.label}
              </h2>
              <p className="mt-1 text-sm text-navy-600">{action.description}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PanelsTopLeft className="h-5 w-5 text-navy-600" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-navy-950">Estado de los paneles</h2>
          </div>
          <Link href="/admin/paneles" className="text-sm font-medium text-navy-950 hover:underline">
            Ver todos →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {ADMIN_PANELS.map((panel) => {
            const status = statuses[panel.id] ?? panel.defaultStatus;
            const canEnter = status === 'active';

            return (
              <div
                key={panel.id}
                className="flex items-start gap-3 rounded-xl border border-navy-100 p-4"
              >
                <panel.icon className="mt-0.5 h-6 w-6 flex-shrink-0 text-navy-600" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy-950">{panel.name}</p>
                  <p className="mt-0.5 text-sm text-navy-600">{panel.description}</p>
                  <div className="mt-3">
                    {canEnter ? (
                      <Link
                        href={panel.href}
                        className="inline-flex items-center gap-1 text-sm font-medium text-navy-950 hover:underline"
                      >
                        Entrar <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                        {status === 'coming_soon' ? 'Próximamente' : 'Oculto'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-navy-600" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-navy-950">Últimos negocios</h2>
        </div>
        <div className="mt-4 divide-y divide-navy-100">
          {businesses.slice(0, 5).map((business) => {
            const billing = getBillingState(business.billing);
            return (
              <div
                key={business.id}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-navy-950">
                    {business.branding.name || business.email}
                  </p>
                  <p className="truncate text-xs text-navy-500">{business.email}</p>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-navy-500">Corte: {formatStoreDate(billing.cutoffDate)}</span>
                  {billing.phase === 'suspended' ? (
                    <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 font-medium text-red-700">
                      Suspendido
                    </span>
                  ) : billing.phase === 'warning' ? (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                      Por vencer
                    </span>
                  ) : (
                    <span className="rounded-full border border-green-200 bg-green-50 px-2 py-0.5 font-medium text-green-700">
                      Al día
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
