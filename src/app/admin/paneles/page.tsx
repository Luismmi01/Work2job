/**
 * Work2Job - Admin Panels Management
 * Permite activar, marcar como próximamente u ocultar cada panel.
 * El estado se refleja en la landing pública (persistencia local de demo).
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import {
  ADMIN_PANELS,
  PANEL_STATUS_LABELS,
  type AdminPanelStatus,
} from '@/core/admin/panels';
import { usePanelStatuses } from '@/core/admin/panel-status';
import {
  formatPrice,
  getDefaultPanelPrice,
  usePanelPrices,
  usePromotions,
  describePromotion,
  isPromotionActive,
  toDateOnly,
  PROMOTION_AUDIENCE_LABELS,
  PROMOTION_KIND_LABELS,
  type PanelPrice,
  type PanelPromotion,
  type PromotionAudience,
  type PromotionKind,
} from '@/core/admin/business-store';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  EyeOff,
  ExternalLink,
  CreditCard,
  Gift,
  Plus,
  Trash2,
  Percent,
} from 'lucide-react';

const STATUS_STYLES: Record<AdminPanelStatus, string> = {
  active: 'border-green-200 bg-green-50 text-green-700',
  coming_soon: 'border-amber-200 bg-amber-50 text-amber-700',
  inactive: 'border-navy-200 bg-navy-50 text-navy-600',
};

const STATUS_ICONS = {
  active: CheckCircle2,
  coming_soon: Clock,
  inactive: EyeOff,
};

function PanelPriceEditor({
  panelId,
  price,
  onSave,
}: {
  panelId: string;
  price: PanelPrice;
  onSave: (patch: Partial<Omit<PanelPrice, 'panelId'>>) => void;
}) {
  const [monthly, setMonthly] = React.useState(String(price.monthly));
  const [yearly, setYearly] = React.useState(String(price.yearly));
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    setMonthly(String(price.monthly));
    setYearly(String(price.yearly));
  }, [price.monthly, price.yearly]);

  const handleSave = () => {
    const monthlyValue = Number(monthly);
    const yearlyValue = Number(yearly);
    if (!Number.isFinite(monthlyValue) || monthlyValue < 0) return;
    if (!Number.isFinite(yearlyValue) || yearlyValue < 0) return;
    onSave({ monthly: monthlyValue, yearly: yearlyValue });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mt-4 rounded-xl border border-navy-100 bg-navy-50/60 p-4">
      <div className="flex items-center gap-2">
        <CreditCard className="h-4 w-4 text-navy-600" aria-hidden="true" />
        <p className="text-xs font-semibold uppercase tracking-wider text-navy-600">
          Precio del panel
        </p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="block text-xs font-medium text-navy-600">
          Mensual ({price.currency})
          <input
            type="number"
            min={0}
            value={monthly}
            onChange={(event) => setMonthly(event.target.value)}
            className="mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
          />
        </label>
        <label className="block text-xs font-medium text-navy-600">
          Anual ({price.currency})
          <input
            type="number"
            min={0}
            value={yearly}
            onChange={(event) => setYearly(event.target.value)}
            className="mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
          />
        </label>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-navy-500">
          {formatPrice(price.monthly, price.currency)} / mes ·{' '}
          {formatPrice(price.yearly, price.currency)} / año
        </p>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-lg bg-navy-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
        >
          {saved ? 'Guardado' : 'Guardar precio'}
        </button>
      </div>
    </div>
  );
}

export default function AdminPanelsPage() {
  const { statuses, setStatus } = usePanelStatuses();
  const { prices, setPrice } = usePanelPrices();

  const counts = {
    active: ADMIN_PANELS.filter((panel) => statuses[panel.id] === 'active').length,
    coming_soon: ADMIN_PANELS.filter((panel) => statuses[panel.id] === 'coming_soon').length,
    inactive: ADMIN_PANELS.filter((panel) => statuses[panel.id] === 'inactive').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-950">Paneles</h1>
          <p className="mt-1 text-navy-600">
            Administra qué paneles se muestran en la landing y cuáles ya pueden usar los negocios.
          </p>
        </div>
        <Link
          href="/#paneles"
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-navy-200 bg-white px-4 py-2.5 text-sm font-medium text-navy-950 hover:bg-navy-50"
        >
          Ver sección en la landing
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <CheckCircle2 className="h-6 w-6 text-accent-600" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold text-navy-950">{counts.active}</p>
          <p className="text-sm text-navy-600">Activos en la landing</p>
        </Card>
        <Card className="p-5">
          <Clock className="h-6 w-6 text-amber-600" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold text-navy-950">{counts.coming_soon}</p>
          <p className="text-sm text-navy-600">En próximamente</p>
        </Card>
        <Card className="p-5">
          <EyeOff className="h-6 w-6 text-navy-500" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold text-navy-950">{counts.inactive}</p>
          <p className="text-sm text-navy-600">Ocultos</p>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_PANELS.map((panel) => {
          const status = statuses[panel.id] ?? panel.defaultStatus;
          const StatusIcon = STATUS_ICONS[status];

          return (
            <Card key={panel.id} className="flex h-full flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <panel.icon className="h-8 w-8 text-navy-600" aria-hidden="true" />
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
                >
                  <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  {PANEL_STATUS_LABELS[status]}
                </span>
              </div>

              <h2 className="mt-4 font-semibold text-navy-950">{panel.name}</h2>
              <p className="mt-1 flex-1 text-sm text-navy-600">{panel.description}</p>
              <p className="mt-3 text-xs text-navy-500">
                <span className="font-medium text-navy-600">Para:</span> {panel.audience}
              </p>

              <label
                htmlFor={`status-${panel.id}`}
                className="mt-4 block text-xs font-medium uppercase tracking-wider text-navy-500"
              >
                Estado del panel
              </label>
              <select
                id={`status-${panel.id}`}
                value={status}
                onChange={(event) =>
                  setStatus(panel.id, event.target.value as AdminPanelStatus)
                }
                className="mt-1.5 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
              >
                <option value="active">Activo — visible y disponible</option>
                <option value="coming_soon">Próximamente — visible sin venta</option>
                <option value="inactive">Oculto — no aparece en la landing</option>
              </select>

              <PanelPriceEditor
                panelId={panel.id}
                price={prices[panel.id] ?? getDefaultPanelPrice(panel.id)}
                onSave={(patch) => setPrice(panel.id, patch)}
              />

              <div className="mt-4 flex items-center justify-between border-t border-navy-100 pt-4">
                <code className="rounded bg-navy-50 px-2 py-1 text-xs text-navy-600">
                  {panel.moduleId}
                </code>
                {status === 'active' ? (
                  <Link
                    href={panel.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-navy-950 hover:underline"
                  >
                    Entrar
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="text-xs text-navy-400">No disponible</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <h2 className="font-semibold text-navy-950">¿Cómo funciona cada estado?</h2>
        <ul className="mt-3 space-y-2 text-sm text-navy-600">
          <li>
            <strong className="text-navy-950">Activo:</strong> aparece en la landing y los negocios
            pueden entrar a usarlo.
          </li>
          <li>
            <strong className="text-navy-950">Próximamente:</strong> aparece en la sección
            “Próximamente” de la landing, pero no se puede adquirir todavía.
          </li>
          <li>
            <strong className="text-navy-950">Oculto:</strong> no se muestra en la landing ni está
            disponible para los negocios.
          </li>
        </ul>
        <p className="mt-3 text-xs text-navy-500">
          En esta versión de demostración el estado se guarda en este navegador.
        </p>
      </Card>
    </div>
  );
}
