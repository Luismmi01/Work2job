/**
 * Work2Job - Admin Businesses
 * Alta y administración de negocios: acceso, cobros, cortes y suspensión.
 */

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ADMIN_PANELS } from '@/core/admin/panels';
import {
  BILLING_GRACE_DAYS,
  createBusiness,
  deleteBusiness,
  formatPrice,
  formatStoreDate,
  getBillingState,
  registerPayment,
  setActiveBusiness,
  setBusinessCutoff,
  simulateCutoff,
  toDateOnly,
  addBillingCycle,
  useAdminStore,
  type BillingCycle,
} from '@/core/admin/business-store';
import {
  Building2,
  Plus,
  CreditCard,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Ban,
  Trash2,
  ExternalLink,
  Mail,
} from 'lucide-react';

export default function AdminBusinessesPage() {
  const router = useRouter();
  const { businesses, prices } = useAdminStore();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [panelId, setPanelId] = useState(ADMIN_PANELS[0]?.id ?? 'landing');
  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [error, setError] = useState<string | null>(null);
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);
  const [previewCutoff, setPreviewCutoff] = useState<string | null>(null);

  useEffect(() => {
    setPreviewCutoff(
      formatStoreDate(toDateOnly(addBillingCycle(new Date(), cycle)))
    );
  }, [cycle]);

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setCreatedEmail(null);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Escribe un correo electrónico válido.');
      return;
    }
    if (businesses.some((business) => business.email.toLowerCase() === email.trim().toLowerCase())) {
      setError('Ya existe un negocio con ese correo.');
      return;
    }

    const business = createBusiness({
      email: email.trim(),
      name: name.trim(),
      panelId,
      billingCycle: cycle,
    });

    setCreatedEmail(business.email);
    setEmail('');
    setName('');
  };

  const handleOpen = (businessId: string) => {
    setActiveBusiness(businessId);
    router.push('/landing-panel');
  };

  const handleDelete = (businessId: string, label: string) => {
    if (typeof window !== 'undefined' && !window.confirm(`¿Eliminar el negocio "${label}"?`)) {
      return;
    }
    deleteBusiness(businessId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Negocios</h1>
        <p className="mt-1 text-navy-600">
          Da de alta negocios, registra pagos y controla el corte de cada panel. Si no se paga,
          el servicio se suspende {BILLING_GRACE_DAYS} días después del corte.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-navy-600" aria-hidden="true" />
            <h2 className="font-semibold text-navy-950">Nuevo negocio</h2>
          </div>
          <p className="mt-1 text-sm text-navy-600">
            El negocio recibe acceso por correo y crea su contraseña al iniciar sesión.
          </p>

          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <Input
              label="Correo del negocio"
              type="email"
              placeholder="dueno@negocio.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />
            <Input
              label="Nombre (opcional)"
              placeholder="Ej. Café La Esquina"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />

            <label className="block text-sm font-medium text-navy-700">
              Panel
              <select
                value={panelId}
                onChange={(event) => setPanelId(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-navy-200 bg-white px-3 py-2.5 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
              >
                {ADMIN_PANELS.map((panel) => (
                  <option key={panel.id} value={panel.id}>
                    {panel.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-navy-700">
              Ciclo de cobro
              <select
                value={cycle}
                onChange={(event) => setCycle(event.target.value as BillingCycle)}
                className="mt-1.5 w-full rounded-lg border border-navy-200 bg-white px-3 py-2.5 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
              >
                <option value="monthly">Mensual</option>
                <option value="yearly">Anual</option>
              </select>
            </label>

            <p className="rounded-lg bg-navy-50 p-3 text-xs text-navy-600">
              Precio configurado: {formatPrice(prices[panelId]?.monthly ?? 0, prices[panelId]?.currency ?? 'MXN')} / mes.
              {previewCutoff ? ` El primer corte será el ${previewCutoff}.` : ' El primer corte se calculará al crear el negocio.'}
            </p>

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}
            {createdEmail && (
              <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700" role="status">
                Negocio creado. Puede iniciar sesión con <strong>{createdEmail}</strong> para crear su contraseña.
              </p>
            )}

            <Button type="submit" className="w-full">
              Crear negocio
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {businesses.length === 0 && (
            <Card className="p-6 text-sm text-navy-600">
              Aún no hay negocios registrados. Crea el primero con el formulario.
            </Card>
          )}

          {businesses.map((business) => {
            const billing = getBillingState(business.billing);
            const statusLabel =
              billing.phase === 'suspended'
                ? 'Suspendido'
                : billing.phase === 'warning'
                  ? 'Aviso de suspensión'
                  : business.accountStatus === 'invited'
                    ? 'Invitado'
                    : 'Activo';

            const statusClass =
              billing.phase === 'suspended'
                ? 'border-red-200 bg-red-50 text-red-700'
                : billing.phase === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-700'
                  : business.accountStatus === 'invited'
                    ? 'border-navy-200 bg-navy-50 text-navy-600'
                    : 'border-green-200 bg-green-50 text-green-700';

            return (
              <Card key={business.id} className="p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate font-semibold text-navy-950">
                        {business.branding.name || 'Sin nombre'}
                      </h2>
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-navy-600">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      {business.email}
                    </p>
                    <p className="mt-1 text-xs text-navy-500">
                      Panel: {ADMIN_PANELS.find((panel) => panel.id === business.panelId)?.name ?? business.panelId}
                      {' · '}
                      {formatPrice(business.billing.price, 'MXN')} / {business.billing.cycle === 'yearly' ? 'año' : 'mes'}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
                      onClick={() => handleOpen(business.id)}
                    >
                      Abrir panel
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => handleDelete(business.id, business.branding.name || business.email)}
                    >
                      Eliminar
                    </Button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 rounded-xl border border-navy-100 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-navy-500">Corte</p>
                    <p className="mt-1 text-sm font-semibold text-navy-950">
                      {formatStoreDate(billing.cutoffDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-navy-500">
                      Suspensión
                    </p>
                    <p className="mt-1 text-sm font-semibold text-navy-950">
                      {formatStoreDate(billing.suspensionDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-navy-500">Estado</p>
                    <p className="mt-1 text-sm text-navy-600">
                      {billing.phase === 'suspended'
                        ? 'Servicio suspendido'
                        : billing.phase === 'warning'
                          ? `Se suspende en ${billing.daysUntilSuspension} día(s)`
                          : `Pago al día`}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-end gap-3">
                  <Button
                    size="sm"
                    leftIcon={<CreditCard className="h-3.5 w-3.5" />}
                    onClick={() => registerPayment(business.id)}
                  >
                    Registrar pago
                  </Button>
                  <label className="text-xs font-medium text-navy-600">
                    Ajustar corte
                    <input
                      type="date"
                      value={billing.cutoffDate}
                      onChange={(event) => setBusinessCutoff(business.id, event.target.value)}
                      className="mt-1 block rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
                    />
                  </label>
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Clock className="h-3.5 w-3.5" />}
                    onClick={() => simulateCutoff(business.id, 1)}
                  >
                    Simular corte
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    leftIcon={<Ban className="h-3.5 w-3.5" />}
                    onClick={() => simulateCutoff(business.id, BILLING_GRACE_DAYS + 1)}
                  >
                    Simular suspensión
                  </Button>
                </div>

                {billing.phase === 'warning' && (
                  <p className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
                    <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    El corte ya pasó. El negocio verá el aviso de suspensión y el servicio se
                    suspenderá el {formatStoreDate(billing.suspensionDate)}.
                  </p>
                )}
                {billing.phase === 'suspended' && (
                  <p className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <Ban className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    Servicio suspendido. Al registrar el pago se reactiva el panel del negocio.
                  </p>
                )}
                {business.accountStatus === 'invited' && (
                  <p className="mt-3 flex items-start gap-2 rounded-lg border border-navy-200 bg-navy-50 p-3 text-xs text-navy-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    Cuenta invitada: al iniciar sesión se le pedirá crear su contraseña y completar
                    los datos faltantes.
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-navy-600" aria-hidden="true" />
          <h2 className="font-semibold text-navy-950">Ciclo de cobro</h2>
        </div>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-navy-600">
          <li>La fecha de corte marca el vencimiento del pago.</li>
          <li>Durante {BILLING_GRACE_DAYS} días el negocio ve un aviso de suspensión en su panel.</li>
          <li>Si no se registra el pago, el panel muestra la pantalla de servicio suspendido.</li>
          <li>Al registrar el pago se calcula el siguiente corte según el ciclo contratado.</li>
        </ol>
        <p className="mt-3 text-xs text-navy-500">
          Los datos se guardan en este navegador (versión de demostración).{' '}
          <Link href="/admin/sitios" className="font-medium text-navy-950 hover:underline">
            Crear una página web →
          </Link>
        </p>
      </Card>
    </div>
  );
}
