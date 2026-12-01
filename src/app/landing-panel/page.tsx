/**
 * Work2Job - Landing Panel Home (Demo)
 * Resumen del negocio de ejemplo y accesos rápidos. Sin autenticación.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { useDemoLandingBusiness } from '@/core/demo/landing-demo';
import { useLandingAnalytics } from '@/core/demo/landing-analytics';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { VisitsChart } from '@/components/landing/VisitsChart';
import {
  Store,
  CreditCard,
  LayoutTemplate,
  ArrowRight,
  CheckCircle2,
  Circle,
  Globe,
  Image as ImageIcon,
  FlaskConical,
  BarChart3,
  Eye,
} from 'lucide-react';

export default function LandingPanelHomePage() {
  const { business } = useDemoLandingBusiness();
  const { totals, days } = useLandingAnalytics();

  const logo = business.logo;
  const name = business.name;
  const tagline = business.tagline;

  const steps = [
    { label: 'Agrega el logo de tu negocio', done: Boolean(logo), href: '/landing-panel/negocio' },
    { label: 'Confirma el nombre del negocio', done: Boolean(name), href: '/landing-panel/negocio' },
    { label: 'Escribe tu lema', done: Boolean(tagline), href: '/landing-panel/negocio' },
    { label: 'Activa tu suscripción', done: business.status === 'active', href: '/landing-panel/suscripcion' },
  ];
  const completed = steps.filter((step) => step.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            Versión de demostración
          </span>
          <h1 className="mt-2 text-2xl font-bold text-navy-950">
            Hola, {name || 'bienvenido'}
          </h1>
          <p className="mt-1 text-navy-600">
            Este es un panel de muestra con datos de ejemplo. Explora la configuración de tu
            landing page.
          </p>
        </div>
        <Link href="/landing-panel/negocio">
          <Button>
            Editar mi negocio
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-500">
            Vista previa de tu marca
          </h2>
          <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-navy-100 bg-navy-50">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt={`Logo de ${name}`} className="h-full w-full object-contain" />
              ) : (
                <ImageIcon className="h-8 w-8 text-navy-400" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xl font-bold text-navy-950">{name}</p>
              <p className="mt-1 text-navy-600">
                {tagline || 'Aún no has agregado un lema para tu negocio.'}
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-navy-500">
                <Globe className="h-4 w-4" aria-hidden="true" />
                {business.websiteUrl || 'Sitio web aún no publicado'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-500">
            Avance de configuración
          </h2>
          <p className="mt-2 text-3xl font-bold text-navy-950">
            {completed}/{steps.length}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-navy-100">
            <div
              className="h-full rounded-full bg-accent-600 transition-all"
              style={{ width: `${(completed / steps.length) * 100}%` }}
            />
          </div>
          <ul className="mt-4 space-y-2">
            {steps.map((step) => (
              <li key={step.label}>
                <Link
                  href={step.href}
                  className="flex items-start gap-2 text-sm text-navy-600 hover:text-navy-950"
                >
                  {step.done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-600" aria-hidden="true" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 flex-shrink-0 text-navy-300" aria-hidden="true" />
                  )}
                  {step.label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-navy-600" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-navy-950">Analítica de visitas</h2>
          </div>
          <Link
            href="/landing-panel/analitica"
            className="inline-flex items-center gap-1 text-sm font-medium text-navy-950 hover:underline"
          >
            Ver analítica
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            { label: 'Hoy', value: totals.today, icon: Eye },
            { label: 'Últimos 7 días', value: totals.last7, icon: BarChart3 },
            { label: 'Último mes', value: totals.last30, icon: BarChart3 },
          ].map((metric) => (
            <div key={metric.label} className="rounded-xl border border-navy-100 p-4">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-navy-500">
                <metric.icon className="h-4 w-4" aria-hidden="true" />
                {metric.label}
              </div>
              <p className="mt-2 text-2xl font-bold text-navy-950">
                {metric.value.toLocaleString('es-MX')}
              </p>
              <p className="mt-0.5 text-xs text-navy-500">visitas</p>
            </div>
          ))}
        </div>
        <div className="mt-5">
          <VisitsChart days={days.slice(-14)} height={150} />
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/landing-panel/negocio" className="group">
          <Card className="h-full p-5 transition-shadow hover:shadow-md">
            <Store className="h-8 w-8 text-navy-600" aria-hidden="true" />
            <h3 className="mt-4 font-semibold text-navy-950 group-hover:underline">Mi negocio</h3>
            <p className="mt-1 text-sm text-navy-600">Logo, nombre y lema de tu página web.</p>
          </Card>
        </Link>
        <Link href="/landing-panel/analitica" className="group">
          <Card className="h-full p-5 transition-shadow hover:shadow-md">
            <BarChart3 className="h-8 w-8 text-navy-600" aria-hidden="true" />
            <h3 className="mt-4 font-semibold text-navy-950 group-hover:underline">Analítica</h3>
            <p className="mt-1 text-sm text-navy-600">Visitas de hoy, 7 días y último mes.</p>
          </Card>
        </Link>
        <Link href="/landing-panel/suscripcion" className="group">
          <Card className="h-full p-5 transition-shadow hover:shadow-md">
            <CreditCard className="h-8 w-8 text-navy-600" aria-hidden="true" />
            <h3 className="mt-4 font-semibold text-navy-950 group-hover:underline">Suscripción</h3>
            <p className="mt-1 text-sm text-navy-600">Consulta tu plan y realiza tu pago.</p>
          </Card>
        </Link>
        <Link href="/landing-panel/editor" className="group">
          <Card className="h-full p-5 transition-shadow hover:shadow-md">
            <LayoutTemplate className="h-8 w-8 text-navy-600" aria-hidden="true" />
            <h3 className="mt-4 font-semibold text-navy-950 group-hover:underline">
              Editor web <span className="ml-1 text-xs font-medium text-navy-400">(próximamente)</span>
            </h3>
            <p className="mt-1 text-sm text-navy-600">Diseña y publica tu landing page.</p>
          </Card>
        </Link>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-navy-950">Un plan simple, solo para tu web</h3>
        <p className="mt-1 text-navy-600">
          Este panel está pensado para negocios que solo necesitan presencia en internet. No incluye
          panel de clientes ni módulos operativos avanzados.
        </p>
      </Card>
    </div>
  );
}
