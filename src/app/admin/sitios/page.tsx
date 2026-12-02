/**
 * Work2Job - Admin Websites
 * Crea páginas web para un panel, con opción de heredar otra página.
 * La entrega se hace únicamente con el correo del negocio.
 */

'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ADMIN_PANELS } from '@/core/admin/panels';
import {
  createWebsite,
  deliverWebsite,
  deleteWebsite,
  useAdminStore,
  type ManagedWebsite,
} from '@/core/admin/business-store';
import {
  Globe,
  Plus,
  Copy,
  Send,
  Trash2,
  CheckCircle2,
  Mail,
  LayoutTemplate,
} from 'lucide-react';

function WebsiteCard({ website }: { website: ManagedWebsite }) {
  const [email, setEmail] = useState(website.deliveredToEmail ?? '');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inherited = website.inheritedFrom;

  const handleDeliver = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Escribe un correo válido para entregar la página.');
      return;
    }

    try {
      const business = deliverWebsite(website.id, email.trim());
      setNotice(
        `Página entregada. El negocio ${business.email} podrá iniciar sesión para crear su contraseña.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo entregar la página.');
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-semibold text-navy-950">{website.name}</h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                website.status === 'published'
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-amber-200 bg-amber-50 text-amber-700'
              }`}
            >
              {website.status === 'published' ? 'Entregada' : 'Borrador'}
            </span>
          </div>
          <p className="mt-1 text-sm text-navy-600">
            Panel: {ADMIN_PANELS.find((panel) => panel.id === website.panelId)?.name ?? website.panelId}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-navy-500">
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {website.mode === 'inherit'
              ? `Heredada de ${inherited ?? 'otra página'}`
              : 'Diseño propio'}
          </p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
          onClick={() => {
            if (typeof window !== 'undefined' && window.confirm(`¿Eliminar "${website.name}"?`)) {
              deleteWebsite(website.id);
            }
          }}
        >
          Eliminar
        </Button>
      </div>

      <div className="mt-4 rounded-xl border border-navy-100 bg-navy-50/60 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-navy-500">Contenido</p>
        <p className="mt-1 text-sm font-semibold text-navy-950">
          {website.branding.name || 'Sin nombre'}
        </p>
        <p className="text-sm text-navy-600">{website.branding.tagline || 'Sin lema'}</p>
        {website.branding.websiteUrl && (
          <p className="mt-1 text-xs text-navy-500">{website.branding.websiteUrl}</p>
        )}
      </div>

      <form onSubmit={handleDeliver} className="mt-4 space-y-3">
        <Input
          label="Entregar al negocio (correo)"
          type="email"
          placeholder="dueno@negocio.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          leftIcon={<Mail className="h-4 w-4" />}
          helperText="Solo se necesita el correo. El negocio creará su contraseña al iniciar sesión."
        />
        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="rounded-lg border border-green-200 bg-green-50 p-2.5 text-xs text-green-700" role="status">
            {notice}
          </p>
        )}
        <Button type="submit" size="sm" leftIcon={<Send className="h-3.5 w-3.5" />}>
          {website.status === 'published' ? 'Reenviar / actualizar entrega' : 'Entregar página'}
        </Button>
      </form>
    </Card>
  );
}

export default function AdminWebsitesPage() {
  const { websites } = useAdminStore();
  const [name, setName] = useState('');
  const [panelId, setPanelId] = useState(ADMIN_PANELS[0]?.id ?? 'landing');
  const [mode, setMode] = useState<'own' | 'inherit'>('own');
  const [inheritedFrom, setInheritedFrom] = useState(websites[0]?.id ?? '');
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);

  const inheritedWebsite = websites.find((website) => website.id === inheritedFrom);
  const linkedPanelId = mode === 'inherit' && inheritedWebsite ? inheritedWebsite.panelId : panelId;
  const linkedPanel = ADMIN_PANELS.find((panel) => panel.id === linkedPanelId);

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setCreated(null);

    if (!name.trim()) {
      setError('Escribe un nombre para la página web.');
      return;
    }
    if (mode === 'inherit' && !inheritedWebsite) {
      setError('Selecciona la página web que quieres heredar.');
      return;
    }

    const website = createWebsite({
      name: name.trim(),
      panelId: linkedPanelId,
      mode,
      inheritedFrom: mode === 'inherit' ? inheritedFrom : undefined,
    });

    setCreated(website.name);
    setName('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-950">Sitios web</h1>
        <p className="mt-1 text-navy-600">
          Crea la página web final para un panel. Puedes heredar el diseño de otra página y
          entregarla al negocio colocando únicamente su correo.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-1">
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-navy-600" aria-hidden="true" />
            <h2 className="font-semibold text-navy-950">Nueva página web</h2>
          </div>

          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <Input
              label="Nombre de la página"
              placeholder="Ej. Café La Esquina"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />

            <label className="block text-sm font-medium text-navy-700">
              Panel al que pertenece
              <select
                value={linkedPanelId}
                onChange={(event) => setPanelId(event.target.value)}
                disabled={mode === 'inherit'}
                className="mt-1.5 w-full rounded-lg border border-navy-200 bg-white px-3 py-2.5 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500 disabled:cursor-not-allowed disabled:bg-navy-50 disabled:text-navy-500"
              >
                {ADMIN_PANELS.map((panel) => (
                  <option key={panel.id} value={panel.id}>
                    {panel.name}
                  </option>
                ))}
              </select>
              {mode === 'inherit' && (
                <span className="mt-1.5 block text-xs font-normal text-navy-500">
                  El panel se vincula automáticamente con la página heredada
                  {linkedPanel ? `: ${linkedPanel.name}` : ''}.
                </span>
              )}
            </label>

            <div>
              <p className="text-sm font-medium text-navy-700">Origen del diseño</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMode('own')}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                    mode === 'own'
                      ? 'border-navy-950 bg-navy-950 text-white'
                      : 'border-navy-200 bg-white text-navy-700'
                  }`}
                >
                  Propio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('inherit');
                    const firstInherited = websites.find((website) => website.id === inheritedFrom) ?? websites[0];
                    if (firstInherited) setInheritedFrom(firstInherited.id);
                  }}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                    mode === 'inherit'
                      ? 'border-navy-950 bg-navy-950 text-white'
                      : 'border-navy-200 bg-white text-navy-700'
                  }`}
                >
                  Heredar
                </button>
              </div>
            </div>

            {mode === 'inherit' && (
              <label className="block text-sm font-medium text-navy-700">
                Página a heredar
                <select
                  value={inheritedFrom}
                  onChange={(event) => setInheritedFrom(event.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-navy-200 bg-white px-3 py-2.5 text-sm text-navy-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500"
                >
                  <option value="">Selecciona una página</option>
                  {websites.map((website) => (
                    <option key={website.id} value={website.id}>
                      {website.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {error && (
              <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}
            {created && (
              <p className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700" role="status">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
                Página “{created}” creada como borrador. Entrégala con el correo del negocio.
              </p>
            )}

            <Button type="submit" className="w-full">
              Crear página web
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          {websites.length === 0 && (
            <Card className="p-6 text-sm text-navy-600">
              Aún no hay páginas web. Crea la primera con el formulario.
            </Card>
          )}
          {websites.map((website) => (
            <WebsiteCard key={website.id} website={website} />
          ))}
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="h-5 w-5 text-navy-600" aria-hidden="true" />
          <h2 className="font-semibold text-navy-950">Entrega en 3 pasos</h2>
        </div>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-navy-600">
          <li>Selecciona el panel al que pertenece la página.</li>
          <li>Elige un diseño propio o hereda una página existente.</li>
          <li>Entrega la página colocando solo el correo del negocio.</li>
        </ol>
        <p className="mt-3 flex items-start gap-2 text-xs text-navy-500">
          <Globe className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
          Cuando el negocio inicie sesión por primera vez se le pedirá crear su contraseña y
          completar los datos faltantes.
        </p>
      </Card>
    </div>
  );
}
