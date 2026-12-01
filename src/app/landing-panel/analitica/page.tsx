/**
 * Work2Job - Landing Analytics (Demo)
 * Visitas a la página del negocio: hoy, últimos 7 días y último mes.
 */

'use client';

import React from 'react';
import { useLandingAnalytics } from '@/core/demo/landing-analytics';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { VisitsChart } from '@/components/landing/VisitsChart';
import {
  Eye,
  CalendarDays,
  BarChart3,
  RotateCcw,
  FlaskConical,
  MousePointerClick,
} from 'lucide-react';

const WEEKDAYS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

function shortDate(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${day}/${month}`;
}

function weekday(iso: string): string {
  const date = new Date(`${iso}T12:00:00`);
  return WEEKDAYS[date.getDay()] ?? '';
}

export default function LandingAnalyticsPage() {
  const { days, totals, recordVisit, reset } = useLandingAnalytics();
  const last7 = days.slice(-7).reverse();

  const metrics = [
    { label: 'Hoy', value: totals.today, description: 'Visitas del día corriente', icon: Eye },
    { label: 'Últimos 7 días', value: totals.last7, description: 'Visitas de la última semana', icon: CalendarDays },
    { label: 'Último mes', value: totals.last30, description: 'Visitas de los últimos 30 días', icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
            <FlaskConical className="h-3 w-3" aria-hidden="true" />
            Datos de ejemplo
          </span>
          <h1 className="mt-2 text-2xl font-bold text-navy-950">Analítica de visitas</h1>
          <p className="mt-1 text-navy-600">
            Consulta cuántas personas entraron a tu página web.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            leftIcon={<MousePointerClick className="h-4 w-4" />}
            onClick={recordVisit}
          >
            Simular visita de hoy
          </Button>
          <Button
            variant="ghost"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            onClick={reset}
          >
            Restaurar
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <metric.icon className="h-7 w-7 text-navy-600" aria-hidden="true" />
              <span className="rounded-full border border-navy-200 bg-navy-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-navy-600">
                {metric.label}
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold text-navy-950">
              {metric.value.toLocaleString('es-MX')}
            </p>
            <p className="mt-1 text-sm text-navy-600">{metric.description}</p>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-navy-950">Visitas por día</h2>
            <p className="mt-1 text-sm text-navy-600">Últimos 30 días</p>
          </div>
          <p className="text-sm text-navy-500">
            Promedio diario:{' '}
            <span className="font-semibold text-navy-950">
              {Math.round(totals.last30 / Math.max(1, days.length))}
            </span>
          </p>
        </div>

        <div className="mt-6">
          <VisitsChart days={days} height={240} />
        </div>
        <div className="mt-2 flex justify-between text-[10px] uppercase tracking-wider text-navy-400">
          <span>{shortDate(days[0]?.date ?? '')}</span>
          <span>Hoy</span>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-navy-950">Desglose de los últimos 7 días</h2>
          <div className="mt-4 overflow-hidden rounded-lg border border-navy-100">
            <table className="w-full text-sm">
              <thead className="bg-navy-50 text-left text-xs uppercase tracking-wider text-navy-500">
                <tr>
                  <th className="px-4 py-2 font-medium">Día</th>
                  <th className="px-4 py-2 text-right font-medium">Visitas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {last7.map((day, index) => (
                  <tr key={day.date} className={index === 0 ? 'bg-accent-50/50' : 'bg-white'}>
                    <td className="px-4 py-2.5 text-navy-700">
                      {index === 0 ? 'Hoy' : `${weekday(day.date)} ${shortDate(day.date)}`}
                    </td>
                    <td className="px-4 py-2.5 text-right font-semibold text-navy-950">
                      {day.visits.toLocaleString('es-MX')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-semibold text-navy-950">Cómo leer tu analítica</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-600">
            <li>
              <strong className="text-navy-950">Hoy:</strong> visitas registradas durante el día
              corriente.
            </li>
            <li>
              <strong className="text-navy-950">Últimos 7 días:</strong> suma de la última semana,
              incluyendo hoy.
            </li>
            <li>
              <strong className="text-navy-950">Último mes:</strong> suma de los últimos 30 días.
            </li>
          </ul>
          <p className="mt-4 rounded-lg border border-navy-100 bg-navy-50 p-3 text-xs text-navy-600">
            En esta demostración los datos son de ejemplo y se guardan en este navegador. Puedes usar
            “Simular visita de hoy” para probar cómo se actualiza el contador.
          </p>
        </Card>
      </div>
    </div>
  );
}
