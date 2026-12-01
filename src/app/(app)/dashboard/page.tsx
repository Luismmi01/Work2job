/**
 * Work2Job - Business Dashboard
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { useMultiTenant } from '@/core/context/multi-tenant-context';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Globe, Users, BarChart3, Layers, ArrowRight } from 'lucide-react';

const QUICK_ACTIONS = [
  { href: '/website-builder', label: 'Editar mi sitio web', description: 'Personaliza el diseño y contenido', icon: Globe },
  { href: '/business-panel', label: 'Panel operativo', description: 'Gestiona tu operación diaria', icon: Layers },
  { href: '/customers', label: 'Clientes', description: 'Administra tu base de clientes', icon: Users },
  { href: '/analytics', label: 'Reportes', description: 'Consulta métricas y resultados', icon: BarChart3 },
];

export default function DashboardPage() {
  const { userProfile, currentTenant } = useMultiTenant();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">
            Hola, {userProfile?.displayName || 'bienvenido'}
          </h1>
          <p className="mt-1 text-navy-600">
            {currentTenant ? `Panel de ${currentTenant.name}` : 'Resumen de tu negocio'}
          </p>
        </div>
        <Link href="/website-builder">
          <Button>
            Editar sitio web
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.map((action) => (
          <Link key={action.href} href={action.href} className="group">
            <Card className="h-full p-5 transition-shadow hover:shadow-md">
              <action.icon className="w-8 h-8 text-navy-600" aria-hidden="true" />
              <h2 className="mt-4 font-semibold text-navy-950 group-hover:underline">{action.label}</h2>
              <p className="mt-1 text-sm text-navy-600">{action.description}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-navy-950">Primeros pasos</h2>
        <p className="mt-1 text-navy-600">
          Configura tu negocio, publica tu sitio web y comienza a recibir clientes.
        </p>
        <div className="mt-4">
          <Link href="/settings" className="text-sm font-medium text-navy-950 hover:underline">
            Ir a configuración →
          </Link>
        </div>
      </Card>
    </div>
  );
}
