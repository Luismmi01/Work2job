/**
 * Work2Job - Super Admin Dashboard
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Building2, Globe, Layers, Zap, Store, BarChart3, ArrowRight } from 'lucide-react';

const ADMIN_SECTIONS = [
  { href: '/super-admin/tenants', label: 'Negocios', description: 'Clientes y tenants', icon: Building2 },
  { href: '/super-admin/sites', label: 'Sitios Web', description: 'Sitios entregados', icon: Globe },
  { href: '/super-admin/templates', label: 'Plantillas', description: 'Diseños por giro', icon: Layers },
  { href: '/super-admin/modules', label: 'Módulos SaaS', description: 'Verticales disponibles', icon: Zap },
  { href: '/super-admin/deliveries', label: 'Entregas', description: 'Sitios y SaaS entregados', icon: Store },
  { href: '/super-admin/analytics', label: 'Analytics', description: 'Métricas de plataforma', icon: BarChart3 },
];

export default function SuperAdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Super Admin</h1>
        <p className="mt-1 text-navy-600">Administra la plataforma, clientes y entregas.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_SECTIONS.map((section) => (
          <Link key={section.href} href={section.href} className="group">
            <Card className="h-full p-5 transition-shadow hover:shadow-md">
              <section.icon className="w-8 h-8 text-navy-600" aria-hidden="true" />
              <h2 className="mt-4 font-semibold text-navy-950 group-hover:underline">{section.label}</h2>
              <p className="mt-1 text-sm text-navy-600">{section.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-navy-950">
                Gestionar <ArrowRight className="w-4 h-4" />
              </span>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-navy-950">Flujo de entrega</h2>
        <ol className="mt-3 space-y-2 text-sm text-navy-600 list-decimal list-inside">
          <li>Crea el sitio web del cliente desde el Website Builder.</li>
          <li>Hereda y asigna los módulos SaaS según su giro.</li>
          <li>Entrega el acceso al cliente con su panel listo para operar.</li>
        </ol>
        <div className="mt-4">
          <Link href="/super-admin/deliveries" className="text-sm font-medium text-navy-950 hover:underline">
            Ir a entregas →
          </Link>
        </div>
      </Card>
    </div>
  );
}
