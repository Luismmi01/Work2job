/**
 * Work2Job - Landing Subscription (Demo)
 * Página de pago de la suscripción con datos de ejemplo.
 */

'use client';

import React, { useState } from 'react';
import { useDemoLandingBusiness } from '@/core/demo/landing-demo';
import { registerPayment, formatPrice, formatStoreDate, addBillingCycle, toDateOnly } from '@/core/admin/business-store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  CreditCard,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Receipt,
  FlaskConical,
  AlertTriangle,
} from 'lucide-react';

const PLAN_INCLUDES = [
  'Página web tipo landing page',
  'Logo, nombre y lema personalizados',
  'Publicación en un dominio Work2Job',
  'Actualizaciones básicas del contenido',
];

export default function LandingSubscriptionPage() {
  const { business } = useDemoLandingBusiness();
  const [notice, setNotice] = useState<string | null>(null);

  const isActive = business.status === 'active';
  const cycleLabel = business.billingCycle === 'yearly' ? 'Anual' : 'Mensual';
  const billing = business.billingState;

  const handlePay = () => {
    if (!business.id) return;
    registerPayment(business.id);
    const nextCutoff = formatStoreDate(
      toDateOnly(addBillingCycle(new Date(), business.billingCycle))
    );
    setNotice(`Pago registrado. Tu siguiente corte será el ${nextCutoff}.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
          <FlaskConical className="h-3 w-3" aria-hidden="true" />
          Datos de ejemplo
        </span>
        <h1 className="mt-2 text-2xl font-bold text-navy-950">Suscripción</h1>
        <p className="mt-1 text-navy-600">
          Consulta tu plan y realiza el pago de tu página web.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-navy-500">
                Plan contratado
              </p>
              <h2 className="mt-1 text-xl font-bold text-navy-950">Presencia Web (Landing)</h2>
              <p className="mt-1 text-sm text-navy-600">
                Solo presencia en internet, sin herramientas avanzadas ni panel de clientes.
              </p>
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
                  {formatPrice(business.price, 'MXN')}
                  <span className="ml-2 text-sm font-medium text-navy-500">
                    / {cycleLabel.toLowerCase()}
                  </span>
                </p>
              </div>
              <span className="rounded-full border border-navy-200 bg-white px-3 py-1 text-xs font-medium text-navy-600">
                Precio configurado por Work2Job
              </span>
            </div>
            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <p className="text-navy-600">
                Fecha de corte: <strong className="text-navy-950">{formatStoreDate(billing.cutoffDate)}</strong>
              </p>
              <p className="text-navy-600">
                Suspensión: <strong className="text-navy-950">{formatStoreDate(billing.suspensionDate)}</strong>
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
            {PLAN_INCLUDES.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-navy-600">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-600" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-6 border-t border-navy-100 pt-5">
            <Button leftIcon={<CreditCard className="h-4 w-4" />} onClick={handlePay}>
              Pagar suscripción
            </Button>
            <p className="mt-2 text-xs text-navy-500">
              Pago simulado para esta demostración. Al pagar se reactiva el panel y se calcula el
              siguiente corte.
            </p>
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
                  Monto: {formatPrice(business.price, 'MXN')} · {cycleLabel.toLowerCase()}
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
