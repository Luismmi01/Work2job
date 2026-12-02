/**
 * Work2Job - Public Panels Section
 * Muestra en la landing únicamente los paneles activos y los que están próximos.
 * El estado se administra desde /admin/paneles.
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { ADMIN_PANELS } from '@/core/admin/panels';
import { usePanelStatuses } from '@/core/admin/panel-status';
import { formatPrice, usePanelPrices, getDefaultPanelPrice } from '@/core/admin/business-store';
import { ArrowUpRight, Clock } from 'lucide-react';

export function PanelsSection() {
  const { statuses } = usePanelStatuses();
  const { prices } = usePanelPrices();

  const activePanels = ADMIN_PANELS.filter(
    (panel) => (statuses[panel.id] ?? panel.defaultStatus) === 'active'
  );
  const comingSoonPanels = ADMIN_PANELS.filter(
    (panel) => (statuses[panel.id] ?? panel.defaultStatus) === 'coming_soon'
  );

  return (
    <section id="paneles" className="bg-white py-12 sm:py-16 lg:py-20" aria-labelledby="panels-title">
      <div className="container-page reveal">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-navy-500">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
              Paneles disponibles
            </span>
            <h2
              id="panels-title"
              className="mt-5 text-[clamp(2.6rem,5.6vw,5rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-navy-950"
            >
              El panel
              <br />
              de tu negocio.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-navy-600 sm:text-base">
            Activa solo lo que necesitas. Cada panel incluye su sitio web y las herramientas
            exactas para tu negocio.
          </p>
        </div>

        {activePanels.length > 0 ? (
          <div className="mt-8 grid gap-px overflow-hidden border border-navy-200 bg-navy-200 sm:grid-cols-2">
            {activePanels.map((panel, index) => (
              <article key={panel.id} className="flex flex-col bg-white p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <panel.icon className="h-7 w-7 text-navy-600" aria-hidden="true" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-navy-400">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <span className="rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-700">
                    Activo
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold tracking-[-0.02em] text-navy-950">
                  {panel.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-600">
                  {panel.description}
                </p>
                <p className="mt-4 text-xs text-navy-500">
                  <span className="font-semibold uppercase tracking-wide text-navy-600">Para:</span>{' '}
                  {panel.audience}
                </p>

                <p className="mt-3 text-lg font-bold text-navy-950">
                  {formatPrice(
                    (prices[panel.id] ?? getDefaultPanelPrice(panel.id)).monthly,
                    (prices[panel.id] ?? getDefaultPanelPrice(panel.id)).currency
                  )}
                  <span className="ml-1 text-xs font-medium text-navy-500">/ mes</span>
                </p>

                <Link
                  href={panel.href}
                  className="mt-6 inline-flex w-fit items-center gap-2 border border-navy-950 bg-navy-950 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-navy-800"
                >
                  Usar este panel
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-navy-200 p-8 text-center">
            <p className="text-sm text-navy-600">
              Estamos preparando los primeros paneles. Vuelve pronto para ver las novedades.
            </p>
          </div>
        )}

        <div className="mt-10 border-t border-navy-200 pt-8">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
            <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-navy-600">
              Próximamente
            </h3>
          </div>

          {comingSoonPanels.length > 0 ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {comingSoonPanels.map((panel) => (
                <div key={panel.id} className="border border-navy-200 bg-navy-50 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <panel.icon className="h-6 w-6 text-navy-500" aria-hidden="true" />
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                      En desarrollo
                    </span>
                  </div>
                  <p className="mt-3 font-semibold text-navy-950">{panel.name}</p>
                  <p className="mt-1 text-sm text-navy-600">{panel.description}</p>
                  <p className="mt-3 text-xs text-navy-500">
                    Próximamente podrá usarse. Aún no disponible para adquirir.
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-navy-600">
              Estamos trabajando en nuevos paneles para otros giros. Cuando estén listos aparecerán
              aquí antes de su lanzamiento.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default PanelsSection;
