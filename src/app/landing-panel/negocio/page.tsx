/**
 * Work2Job - Landing Business Profile (Demo)
 * Datos de ejemplo: logo, nombre y lema. Se guardan en el navegador.
 */

'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useDemoLandingBusiness } from '@/core/demo/landing-demo';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { CustomDomainCard } from '@/components/panels/CustomDomainCard';
import {
  Image as ImageIcon,
  Upload,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  FlaskConical,
} from 'lucide-react';

const MAX_LOGO_BYTES = 1024 * 1024; // 1 MB para la demo local

export default function LandingBusinessPage() {
  const { business, update, updateDomain, reset } = useDemoLandingBusiness();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [logo, setLogo] = useState<string | undefined>(undefined);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(business.name || '');
    setTagline(business.tagline || '');
    setLogo(business.logo);
    setPhone(business.phone || '');
    setAddress(business.address || '');
  }, [business]);

  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setError(null);
    setSaved(false);

    if (!file.type.startsWith('image/')) {
      setError('El archivo debe ser una imagen (PNG, JPG, SVG o WebP).');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError('Para la demo, el logo no debe superar 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setLogo(typeof reader.result === 'string' ? reader.result : undefined);
    reader.onerror = () => setError('No se pudo leer la imagen. Intenta de nuevo.');
    reader.readAsDataURL(file);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (!name.trim()) {
      setError('El nombre del negocio es obligatorio.');
      return;
    }

    try {
      update({ name: name.trim(), tagline: tagline.trim(), logo, phone: phone.trim(), address: address.trim() });
      setSaved(true);
    } catch {
      setError('No se pudieron guardar los datos. El navegador no tiene espacio disponible.');
    }
  };

  const handleReset = () => {
    if (typeof window !== 'undefined' && !window.confirm('¿Restaurar los datos de ejemplo?')) {
      return;
    }
    reset();
    setSaved(false);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
          <FlaskConical className="h-3 w-3" aria-hidden="true" />
          Datos de ejemplo
        </span>
        <h1 className="mt-2 text-2xl font-bold text-navy-950">Mi negocio</h1>
        <p className="mt-1 text-navy-600">
          Estos datos se usarán en tu landing page: logo, nombre y lema. Los cambios se guardan en
          este navegador.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-5 p-6 lg:col-span-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-700">Logo</label>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-navy-100 bg-navy-50">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="Logo del negocio" className="h-full w-full object-contain" />
                ) : (
                  <ImageIcon className="h-8 w-8 text-navy-400" aria-hidden="true" />
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml,image/webp"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  leftIcon={<Upload className="h-4 w-4" />}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {logo ? 'Cambiar logo' : 'Subir logo'}
                </Button>
                <p className="mt-2 text-xs text-navy-500">
                  PNG, JPG, SVG o WebP. Tamaño máximo 1 MB para la demostración.
                </p>
              </div>
            </div>
          </div>

          <Input
            label="Nombre del negocio"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ej. Café La Esquina"
            maxLength={80}
            required
          />

          <Textarea
            label="Lema"
            value={tagline}
            onChange={(event) => setTagline(event.target.value)}
            placeholder="Ej. El mejor café de la ciudad, hecho con amor."
            maxLength={120}
            helperText={`${tagline.length}/120 caracteres`}
          />

          <Input
            label="Teléfono del negocio"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+52 55 1234 5678"
          />

          <Input
            label="Dirección del negocio"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            placeholder="Calle, número, ciudad"
          />

          {error && (
            <div
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}
          {saved && (
            <div
              className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
              role="status"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
              Cambios guardados correctamente en este navegador.
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={handleReset}
            >
              Restaurar ejemplo
            </Button>
            <Button type="submit">Guardar cambios</Button>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-navy-500">
            Vista previa
          </h2>
          <div className="mt-4 rounded-xl border border-navy-100 bg-navy-50 p-5 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl bg-white">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logo} alt="" className="h-full w-full object-contain" />
              ) : (
                <ImageIcon className="h-6 w-6 text-navy-300" aria-hidden="true" />
              )}
            </div>
            <p className="mt-3 font-bold text-navy-950">{name || 'Nombre de tu negocio'}</p>
            <p className="mt-1 text-sm text-navy-600">
              {tagline || 'Tu lema aparecerá aquí.'}
            </p>
          </div>
        </Card>
      </form>

      <CustomDomainCard
        domain={business.domain}
        onChange={updateDomain}
        planActive={business.status === 'active'}
      />
    </div>
  );
}
