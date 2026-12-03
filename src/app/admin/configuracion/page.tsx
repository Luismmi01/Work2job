/**
 * Work2Job - Admin Settings
 *
 * Centraliza la configuración comercial del admin:
 *  - precios base por panel
 *  - promociones (campañas y códigos por cliente)
 *  - precio individual por negocio
 *
 * Persistencia local de demostración, igual que el resto del admin.
 */

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PanelPriceEditor } from '@/components/admin/PanelPriceEditor';
import { ADMIN_PANELS } from '@/core/admin/panels';
import {
  PROMOTION_AUDIENCE_LABELS,
  PROMOTION_KIND_LABELS,
  describePromotion,
  formatPrice,
  formatStoreDate,
  getDefaultPanelPrice,
  isPromotionActive,
  toDateOnly,
  useBusinesses,
  usePanelPrices,
  usePromotions,
  type ManagedBusiness,
  type PanelPromotion,
  type PromotionAudience,
  type PromotionKind,
} from '@/core/admin/business-store';
import {
  BadgePercent,
  Building2,
  CreditCard,
  Gift,
  Plus,
  Settings,
  Tag,
  Trash2,
} from 'lucide-react';

const inputClass =
  'mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500';

const labelClass = 'block text-xs font-medium uppercase tracking-wider text-navy-500';

function todayIso(): string {
  return toDateOnly(new Date());
}

// ============================================
// PROMOCIONES
// ============================================

type NewPromotion = Omit<PanelPromotion, 'id' | 'createdAt'>;

function PromotionForm({
  onCreate,
}: {
  onCreate: (promotion: NewPromotion) => void;
}) {
  const [panelId, setPanelId] = useState(ADMIN_PANELS[0]?.id ?? 'landing');
  const [name, setName] = useState('');
  const [kind, setKind] = useState<PromotionKind>('percent_discount');
  const [audience, setAudience] = useState<PromotionAudience>('all');
  const [customerEmail, setCustomerEmail] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [freeDays, setFreeDays] = useState('7');
  const [freeMonths, setFreeMonths] = useState('1');
  const [discountAmount, setDiscountAmount] = useState('100');
  const [discountPercent, setDiscountPercent] = useState('10');
  const [durationMonths, setDurationMonths] = useState('');
  const [lifetime, setLifetime] = useState(false);
  const [bundlePaidMonths, setBundlePaidMonths] = useState('2');
  const [bundleFreeMonths, setBundleFreeMonths] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    setStartDate((current) => current || todayIso());
  }, []);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!name.trim()) {
      setError('Escribe un nombre para la promoción.');
      return;
    }
    if (!startDate) {
      setError('Indica la fecha de inicio.');
      return;
    }
    if (audience === 'customer' && !customerEmail.trim()) {
      setError('Indica el correo del cliente para esta promoción.');
      return;
    }

    const numeric = (value: string) => Number(value);
    const base: NewPromotion = {
      panelId,
      name: name.trim(),
      kind,
      active: true,
      startDate,
      endDate: endDate || undefined,
      audience,
      customerEmail: audience === 'customer' ? customerEmail.trim().toLowerCase() : undefined,
      lifetime,
    };

    switch (kind) {
      case 'free_days':
        if (!Number.isFinite(numeric(freeDays)) || numeric(freeDays) <= 0) {
          setError('Los días gratis deben ser mayores a cero.');
          return;
        }
        base.freeDays = numeric(freeDays);
        break;
      case 'free_months':
        if (!Number.isFinite(numeric(freeMonths)) || numeric(freeMonths) <= 0) {
          setError('Los meses gratis deben ser mayores a cero.');
          return;
        }
        base.freeMonths = numeric(freeMonths);
        break;
      case 'fixed_discount':
        if (!Number.isFinite(numeric(discountAmount)) || numeric(discountAmount) <= 0) {
          setError('El descuento fijo debe ser mayor a cero.');
          return;
        }
        base.discountAmount = numeric(discountAmount);
        base.durationMonths = durationMonths ? numeric(durationMonths) : undefined;
        break;
      case 'percent_discount':
        if (
          !Number.isFinite(numeric(discountPercent)) ||
          numeric(discountPercent) <= 0 ||
          numeric(discountPercent) >= 100
        ) {
          setError('El descuento porcentual debe estar entre 1 y 99.');
          return;
        }
        base.discountPercent = numeric(discountPercent);
        base.durationMonths = durationMonths ? numeric(durationMonths) : undefined;
        break;
      case 'month_bundle':
        if (
          !Number.isFinite(numeric(bundlePaidMonths)) ||
          numeric(bundlePaidMonths) <= 0 ||
          !Number.isFinite(numeric(bundleFreeMonths)) ||
          numeric(bundleFreeMonths) <= 0
        ) {
          setError('Los meses pagados y gratis deben ser mayores a cero.');
          return;
        }
        base.bundlePaidMonths = numeric(bundlePaidMonths);
        base.bundleFreeMonths = numeric(bundleFreeMonths);
        break;
      default:
        break;
    }

    onCreate(base);
    setName('');
    setCustomerEmail('');
    setNotice('Promoción creada. Puedes activarla o desactivarla en la lista.');
  };

  const showDuration =
    (kind === 'fixed_discount' || kind === 'percent_discount') && !lifetime;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelClass}>
          Nombre de la promoción
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. 20% de bienvenida"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Panel
          <select
            value={panelId}
            onChange={(event) => setPanelId(event.target.value)}
            className={inputClass}
          >
            {ADMIN_PANELS.map((panel) => (
              <option key={panel.id} value={panel.id}>
                {panel.name}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Tipo de promoción
          <select
            value={kind}
            onChange={(event) => setKind(event.target.value as PromotionKind)}
            className={inputClass}
          >
            {Object.entries(PROMOTION_KIND_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className={labelClass}>
          Dirigida a
          <select
            value={audience}
            onChange={(event) => setAudience(event.target.value as PromotionAudience)}
            className={inputClass}
          >
            {Object.entries(PROMOTION_AUDIENCE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {audience === 'customer' && (
          <label className={labelClass}>
            Correo del cliente
            <input
              type="email"
              value={customerEmail}
              onChange={(event) => setCustomerEmail(event.target.value)}
              placeholder="cliente@negocio.com"
              className={inputClass}
            />
          </label>
        )}
        <label className={labelClass}>
          Inicio
          <input
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Fin (opcional)
          <input
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      <div className="grid gap-4 rounded-xl border border-navy-100 bg-navy-50/60 p-4 sm:grid-cols-2">
        {kind === 'free_days' && (
          <label className={labelClass}>
            Días gratis
            <input
              type="number"
              min={1}
              value={freeDays}
              onChange={(event) => setFreeDays(event.target.value)}
              className={inputClass}
            />
          </label>
        )}
        {kind === 'free_months' && (
          <label className={labelClass}>
            Meses gratis
            <input
              type="number"
              min={1}
              value={freeMonths}
              onChange={(event) => setFreeMonths(event.target.value)}
              className={inputClass}
            />
          </label>
        )}
        {kind === 'fixed_discount' && (
          <label className={labelClass}>
            Descuento fijo (MXN)
            <input
              type="number"
              min={1}
              value={discountAmount}
              onChange={(event) => setDiscountAmount(event.target.value)}
              className={inputClass}
            />
          </label>
        )}
        {kind === 'percent_discount' && (
          <label className={labelClass}>
            Descuento (%)
            <input
              type="number"
              min={1}
              max={99}
              value={discountPercent}
              onChange={(event) => setDiscountPercent(event.target.value)}
              className={inputClass}
            />
          </label>
        )}
        {kind === 'month_bundle' && (
          <>
            <label className={labelClass}>
              Meses que paga
              <input
                type="number"
                min={1}
                value={bundlePaidMonths}
                onChange={(event) => setBundlePaidMonths(event.target.value)}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Meses gratis
              <input
                type="number"
                min={1}
                value={bundleFreeMonths}
                onChange={(event) => setBundleFreeMonths(event.target.value)}
                className={inputClass}
              />
            </label>
          </>
        )}
        {(kind === 'fixed_discount' || kind === 'percent_discount') && (
          <label className={labelClass}>
            Duración en meses (opcional)
            <input
              type="number"
              min={1}
              value={durationMonths}
              disabled={lifetime}
              onChange={(event) => setDurationMonths(event.target.value)}
              placeholder="Vacío = indefinida"
              className={inputClass}
            />
          </label>
        )}
        {(kind === 'fixed_discount' || kind === 'percent_discount') && (
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-navy-700">
            <input
              type="checkbox"
              checked={lifetime}
              onChange={(event) => setLifetime(event.target.checked)}
              className="h-4 w-4 rounded border-navy-300"
            />
            Descuento de por vida
          </label>
        )}
      </div>

      {showDuration && (
        <p className="text-xs text-navy-500">
          Si dejas la duración vacía, el descuento se aplicará de forma indefinida.
        </p>
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700" role="status">
          {notice}
        </p>
      )}

      <Button type="submit" leftIcon={<Plus className="h-4 w-4" />}>
        Crear promoción
      </Button>
    </form>
  );
}

function PromotionRow({
  promotion,
  onToggle,
  onRemove,
}: {
  promotion: PanelPromotion;
  onToggle: (active: boolean) => void;
  onRemove: () => void;
}) {
  const panel = ADMIN_PANELS.find((item) => item.id === promotion.panelId);
  const activeNow = isPromotionActive(promotion);

  return (
    <div className="rounded-xl border border-navy-100 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-navy-950">{promotion.name}</p>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                activeNow
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-navy-200 bg-navy-50 text-navy-600'
              }`}
            >
              {activeNow ? 'Activa' : promotion.active ? 'Fuera de vigencia' : 'Desactivada'}
            </span>
          </div>
          <p className="mt-1 text-sm text-navy-600">
            {describePromotion(promotion)} · {panel?.name ?? promotion.panelId}
          </p>
          <p className="mt-1 text-xs text-navy-500">
            {PROMOTION_AUDIENCE_LABELS[promotion.audience]}
            {promotion.customerEmail ? ` (${promotion.customerEmail})` : ''} ·{' '}
            {formatStoreDate(promotion.startDate)}
            {promotion.endDate ? ` → ${formatStoreDate(promotion.endDate)}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={promotion.active ? 'secondary' : 'primary'}
            onClick={() => onToggle(!promotion.active)}
          >
            {promotion.active ? 'Desactivar' : 'Activar'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={onRemove}
          >
            Eliminar
          </Button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// PRECIO INDIVIDUAL POR NEGOCIO
// ============================================

function BusinessPriceRow({
  business,
  suggestedPrice,
  currency,
  onSave,
  onReset,
}: {
  business: ManagedBusiness;
  suggestedPrice: number;
  currency: string;
  onSave: (price: number) => void;
  onReset: () => void;
}) {
  const [price, setPrice] = useState(String(business.billing.price));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setPrice(String(business.billing.price));
  }, [business.billing.price]);

  const isCustom = business.billing.price !== suggestedPrice;
  const period = business.billing.cycle === 'yearly' ? 'año' : 'mes';

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-navy-100 p-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="truncate font-semibold text-navy-950">
          {business.branding.name || business.email}
        </p>
        <p className="truncate text-xs text-navy-500">{business.email}</p>
        <p className="mt-1 text-xs text-navy-500">
          Panel: {ADMIN_PANELS.find((panel) => panel.id === business.panelId)?.name ?? business.panelId}
          {' · '}Precio base: {formatPrice(suggestedPrice, currency)} / {period}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-xs font-medium text-navy-600">
          Precio individual ({period})
          <input
            type="number"
            min={0}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className="mt-1 block w-32 rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
          />
        </label>
        <Button
          size="sm"
          onClick={() => {
            const value = Number(price);
            if (!Number.isFinite(value) || value < 0) return;
            onSave(value);
            setSaved(true);
            window.setTimeout(() => setSaved(false), 1800);
          }}
        >
          {saved ? 'Guardado' : 'Guardar'}
        </Button>
        <Button size="sm" variant="ghost" disabled={!isCustom} onClick={onReset}>
          Restablecer
        </Button>
      </div>
    </div>
  );
}

// ============================================
// PÁGINA
// ============================================

export default function AdminSettingsPage() {
  const { prices, setPrice } = usePanelPrices();
  const { promotions, create, toggle, remove } = usePromotions();
  const { businesses, update } = useBusinesses();

  const sortedPromotions = useMemo(
    () =>
      [...promotions].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [promotions]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Settings className="h-6 w-6 text-navy-600" aria-hidden="true" />
            <h1 className="text-2xl font-bold text-navy-950">Configuración</h1>
          </div>
          <p className="mt-1 text-navy-600">
            Precios por panel, promociones y precios individuales por negocio.
          </p>
        </div>
        <Link
          href="/admin/paneles"
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-navy-200 bg-white px-4 py-2.5 text-sm font-medium text-navy-950 hover:bg-navy-50"
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          Ver paneles
        </Link>
      </div>

      <section>
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-navy-600" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-navy-950">Precios base por panel</h2>
        </div>
        <p className="mt-1 text-sm text-navy-600">
          Estos precios se usan al crear un negocio. Luego puedes ajustar el precio de cada
          negocio en la sección inferior.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_PANELS.map((panel) => (
            <Card key={panel.id} className="p-5">
              <div className="flex items-center gap-2">
                <panel.icon className="h-5 w-5 text-navy-600" aria-hidden="true" />
                <h3 className="font-semibold text-navy-950">{panel.name}</h3>
              </div>
              <p className="mt-1 text-xs text-navy-500">{panel.description}</p>
              <PanelPriceEditor
                panelId={panel.id}
                price={prices[panel.id] ?? getDefaultPanelPrice(panel.id)}
                onSave={(patch) => setPrice(panel.id, patch)}
              />
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-navy-600" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-navy-950">Promociones</h2>
        </div>
        <p className="mt-1 text-sm text-navy-600">
          Crea campañas generales o promociones para un cliente específico.
        </p>

        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <Card className="p-5 lg:col-span-2">
            <h3 className="flex items-center gap-2 font-semibold text-navy-950">
              <BadgePercent className="h-4 w-4 text-navy-600" aria-hidden="true" />
              Nueva promoción
            </h3>
            <div className="mt-4">
              <PromotionForm onCreate={(promotion) => create(promotion)} />
            </div>
          </Card>

          <Card className="p-5 lg:col-span-3">
            <h3 className="font-semibold text-navy-950">Promociones existentes</h3>
            <div className="mt-4 space-y-3">
              {sortedPromotions.length === 0 && (
                <p className="rounded-xl border border-dashed border-navy-200 p-6 text-center text-sm text-navy-500">
                  Aún no hay promociones. Crea la primera con el formulario.
                </p>
              )}
              {sortedPromotions.map((promotion) => (
                <PromotionRow
                  key={promotion.id}
                  promotion={promotion}
                  onToggle={(active) => toggle(promotion.id, active)}
                  onRemove={() => {
                    if (
                      typeof window !== 'undefined' &&
                      !window.confirm(`¿Eliminar la promoción "${promotion.name}"?`)
                    ) {
                      return;
                    }
                    remove(promotion.id);
                  }}
                />
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-navy-600" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-navy-950">Precios individuales por negocio</h2>
        </div>
        <p className="mt-1 text-sm text-navy-600">
          Ajusta el monto mensual de un negocio sin cambiar el precio base de su panel.
        </p>

        <Card className="mt-4 p-5">
          <div className="space-y-3">
            {businesses.length === 0 && (
              <p className="rounded-xl border border-dashed border-navy-200 p-6 text-center text-sm text-navy-500">
                Aún no hay negocios registrados.
              </p>
            )}
            {businesses.map((business) => {
              const panelPrice =
                prices[business.panelId] ?? getDefaultPanelPrice(business.panelId);
              const basePrice =
                business.billing.cycle === 'yearly' ? panelPrice.yearly : panelPrice.monthly;
              const currency = panelPrice.currency;

              return (
                <BusinessPriceRow
                  key={business.id}
                  business={business}
                  suggestedPrice={basePrice}
                  currency={currency}
                  onSave={(price) => update(business.id, { billing: { price } })}
                  onReset={() => update(business.id, { billing: { price: basePrice } })}
                />
              );
            })}
          </div>
        </Card>
      </section>

      <p className="text-xs text-navy-500">
        La configuración comercial se guarda en este navegador (versión de demostración).
      </p>
    </div>
  );
}
