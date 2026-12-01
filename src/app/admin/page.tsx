/**
 * Work2Job - Admin Dashboard
 * Resumen del panel de administración y accesos a los paneles de negocio.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { ADMIN_PANELS } from '@/core/admin/panels';
import { usePanelStatuses } from '@/core/admin/panel-status';
import { PanelsTopLeft, CheckCircle2, Clock, ArrowRight, Layers } from 'lucide-react';

export default function AdminDashboardPage() {
  const { statuses } = usePanelStatuses();

  const total = ADMIN_PANELS.length;
  const active = ADMIN_PANELS.filter((panel) => statuses[panel.id] === 'active').length;
  const comingSoon = ADMIN_PANELS.filter((panel) => statuses[panel.id] === 'coming_soon').length;

  const stats = [
    { label: 'Paneles registrados', value: total, icon: Layers },
    { label: 'Activos', value: active, icon: CheckCircle2 },
    { label: 'Próximamente', value: comingSoon, icon: Clock },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Panel de administración</h1>
          <p className="mt-1 text-navy-600">
            Administra los paneles de negocio creados en la plataforma.
          </p>
        </div>
        <Link href="/admin/paneles">
          <span className="inline-flex items-center gap-2 rounded-lg bg-navy-950 px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-800">
            Gestionar paneles
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <stat.icon className="h-7 w-7 text-navy-600" aria-hidden="true" />
            <p className="mt-4 text-3xl font-bold text-navy-950">{stat.value}</p>
            <p className="mt-1 text-sm text-navy-600">{stat.label}</p>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PanelsTopLeft className="h-5 w-5 text-navy-600" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-navy-950">Acceso rápido a paneles</h2>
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
        <h2 className="text-lg font-semibold text-navy-950">Modo de acceso</h2>
        <p className="mt-1 text-navy-600">
          Por ahora el panel de administración y los paneles de negocio están accesibles sin
          autenticación. La protección de rutas se configurará más adelante.
        </p>
      </Card>
    </div>
  );
}
