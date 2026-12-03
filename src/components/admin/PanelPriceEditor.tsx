/**
 * Work2Job - Editor de precio por panel
 * Reutilizado en /admin/paneles y /admin/configuracion.
 */

'use client';

import React from 'react';
import { CreditCard } from 'lucide-react';
import { formatPrice, type PanelPrice } from '@/core/admin/business-store';

export interface PanelPriceEditorProps {
  panelId: string;
  price: PanelPrice;
  onSave: (patch: Partial<Omit<PanelPrice, 'panelId'>>) => void;
}

export function PanelPriceEditor({ price, onSave }: PanelPriceEditorProps) {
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

export default PanelPriceEditor;
