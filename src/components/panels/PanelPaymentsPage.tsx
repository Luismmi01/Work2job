/**
 * Work2Job - Panel Payments Page
 *
 * Página de pagos compartida por todos los paneles de negocio. La información
 * del plan, moneda y métodos viene de la configuración del panel.
 *
 * El cobro sigue siendo simulado (registro manual) igual que en el resto de la
 * demo, pero la estructura ya separa plan, métodos y proveedor para conectar
 * Stripe/MercadoPago sin rehacer la UI.
 */

'use client';

import React, { useState } from 'react';
import {
  addBillingCycle,
  describePromotion,
  formatPrice,
  formatStoreDate,
  getActivePromotionsForPanel,
  getBestPromotionForPrice,
  getPromotionPrice,
  registerPayment,
  toDateOnly,
  usePromotions,
} from '@/core/admin/business-store';
import type { DemoLandingBusiness } from '@/core/demo/landing-demo';
import type { BusinessPanelConfig } from '@/core/panels/panel-template';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  Landmark,
  Receipt,
  ShieldCheck,
  Wallet,
} from 'lucide-react';

const METHOD_LABELS = {
  card: { label: 'Tarjeta de crédito o débito', icon: CreditCard, note: 'Pago en línea' },
  transfer: { label: 'Transferencia bancaria', icon: Landmark, note: 'Pago manual' },
  cash: { label: 'Efectivo', icon: Wallet, note: 'Pago manual' },
} as const;

const PROVIDER_LABELS = {
  manual: 'Registro manual (demo)',
  stripe: 'Stripe',
  mercadopago: 'Mercado Pago',
} as const;

export interface PanelPaymentsPageProps {
  config: BusinessPanelConfig;
  business: DemoLandingBusiness;
}

export function PanelPaymentsPage({ config, business }: PanelPaymentsPageProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState(config.payments.methods[0] ?? 'card');

  const isActive = business.status === 'active';
  const cycleLabel = business.billingCycle === 'yearly' ? 'Anual' : 'Mensual';
  const billing = business.billingState;
  const currency = config.payments.currency;
  const provider = config.payments.provider;
  const { promotions } = usePromotions();

  const activePromotions = getActivePromotionsForPanel(promotions, business.panelId, {
    email: business.email,
  });
  const bestPromotion = getBestPromotionForPrice(activePromotions, business.price);
  const finalPrice = bestPromotion
    ? getPromotionPrice(bestPromotion, business.price)
    : business.price;
  const hasDiscount = finalPrice < business.price;

  const handlePay = () => {
    if (!business.id) return;
    registerPayment(business.id);
    const nextCutoff = formatStoreDate(
      toDateOnly(addBillingCycle(new Date(), business.billingCycle))
    );
    setNotice(
      `Pago registrado con ${METHOD_LABELS[selectedMethod].label.toLowerCase()}. Tu siguiente corte será el ${nextCutoff}.`
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Pagos</h1>
        <p className="mt-1 text-navy-600">
          Consulta tu plan, revisa tus cortes y registra el pago de tu {config.name.toLowerCase()}.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-navy-500">
                Plan contratado
              </p>
              <h2 className="mt-1 text-xl font-bold text-navy-950">{config.plan.name}</h2>
              <p className="mt-1 text-sm text-navy-600">{config.plan.description}</p>
            </div>
            <span
              className={
                'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ' +
                (isActive
                  ? 'border border-green-200 bg-green-50 text-green-700'
                  : 'border border-amber-200 bg-amber-50 text-amber-700')
              }
            >
              {isActive ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isActive ? 'Activa' : 'Pendiente de configurar'}
            </span>
          </div>

          <div className="mt-6 rounded-xl border border-navy-100 bg-navy-50 p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm text-navy-600">Costo de la suscripción</p>
                <p className="mt-1 text-2xl font-bold text-navy-950">
                  {hasDiscount && (
                    <span className="mr-2 text-base font-medium text-navy-400 line-through">
                      {formatPrice(business.price, currency)}
                    </span>
                  )}
                  {formatPrice(finalPrice, currency)}
                  <span className="ml-2 text-sm font-medium text-navy-500">
                    / {cycleLabel.toLowerCase()}
                  </span>
                </p>
                {bestPromotion && (
                  <p className="mt-1 text-xs font-medium text-green-700">
                    {describePromotion(bestPromotion, business.price, currency)}
                  </p>
                )}
              </div>
              <span className="rounded-full border border-navy-200 bg-white px-3 py-1 text-xs font-medium text-navy-600">
                {hasDiscount ? 'Precio con promoción' : 'Precio configurado por Work2Job'}
              </span>
            </div>
            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <p className="text-navy-600">
                Fecha de corte:{' '}
                <strong className="text-navy-950">{formatStoreDate(billing.cutoffDate)}</strong>
              </p>
              <p className="text-navy-600">
                Suspensión:{' '}
                <strong className="text-navy-950">{formatStoreDate(billing.suspensionDate)}</strong>
              </p>
            </div>
          </div>

          {billing.phase === 'warning' && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
              El corte ya pasó. El servicio se suspenderá el{' '}
              {formatStoreDate(billing.suspensionDate)}, 4 días después del corte, si no se
              registra el pago.
            </div>
          )}

          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {config.plan.includes.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-navy-600">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-600"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-navy-100 pt-5">
            <p className="text-sm font-semibold text-navy-950">Método de pago</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {config.payments.methods.map((method) => {
                const meta = METHOD_LABELS[method];
                const Icon = meta.icon;
                const active = selectedMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setSelectedMethod(method)}
                    aria-pressed={active}
                    className={
                      'flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ' +
                      (active
                        ? 'border-navy-950 bg-navy-50'
                        : 'border-navy-200 bg-white hover:border-navy-300')
                    }
                  >
                    <Icon className="mt-0.5 h-5 w-5 flex-shrink-0 text-navy-600" aria-hidden="true" />
                    <span>
                      <span className="block text-sm font-medium text-navy-950">{meta.label}</span>
                      <span className="block text-xs text-navy-500">{meta.note}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-navy-500">
              <ShieldCheck className="h-4 w-4 text-navy-500" aria-hidden="true" />
              Proveedor: <strong className="text-navy-700">{PROVIDER_LABELS[provider]}</strong>
            </div>

            <div className="mt-4">
              <Button leftIcon={<CreditCard className="h-4 w-4" />} onClick={handlePay}>
                Pagar suscripción
              </Button>
              <p className="mt-2 text-xs text-navy-500">
                Pago simulado para esta demostración. Al pagar se reactiva el panel y se calcula el
                siguiente corte. La pasarela real se conectará usando el proveedor configurado.
              </p>
            </div>

            {notice && (
              <p
                className="mt-3 flex items-start gap-2 rounded-lg border border-navy-200 bg-navy-50 p-3 text-sm text-navy-700"
                role="status"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                {notice}
              </p>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-navy-600" aria-hidden="true" />
            <h2 className="font-semibold text-navy-950">Historial de pagos</h2>
          </div>
          <div className="mt-4 rounded-xl border border-dashed border-navy-200 p-6 text-center">
            {business.lastPaymentAt ? (
              <div className="space-y-1 text-sm text-navy-600">
                <p className="font-medium text-navy-950">
                  Último pago: {formatStoreDate(toDateOnly(new Date(business.lastPaymentAt)))}
                </p>
                <p>
                  Monto: {formatPrice(business.price, currency)} · {cycleLabel.toLowerCase()}
                </p>
                <p>Próximo corte: {formatStoreDate(billing.cutoffDate)}</p>
              </div>
            ) : (
              <p className="text-sm text-navy-500">
                Aún no hay pagos registrados. Al pagar verás aquí el resumen de tu suscripción.
              </p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default PanelPaymentsPage;
