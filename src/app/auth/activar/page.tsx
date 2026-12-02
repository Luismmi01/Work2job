/**
 * Work2Job - Activar acceso del negocio
 * El admin entrega la página solo con el correo. Al entrar por primera vez,
 * el negocio crea su contraseña y completa los datos faltantes del sitio.
 */

'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import {
  findBusinessByEmail,
  setActiveBusiness,
  updateBusiness,
  updateWebsite,
} from '@/core/admin/business-store';
import { auth } from '@/core/auth/firebase-auth';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Store,
  AlertCircle,
} from 'lucide-react';

function ActivateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = (searchParams.get('email') ?? '').toLowerCase();

  const [email, setEmail] = useState(initialEmail);
  const [businessId, setBusinessId] = useState('');
  const [accountStatus, setAccountStatus] = useState<'invited' | 'activated' | 'missing'>('missing');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const business = findBusinessByEmail(email);
    if (!business) {
      setAccountStatus('missing');
      return;
    }
    setBusinessId(business.id);
    setAccountStatus(business.accountStatus);
    setName(business.branding.name);
    setTagline(business.branding.tagline);
    setPhone(business.branding.phone ?? '');
    setAddress(business.branding.address ?? '');
  }, [email]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (accountStatus !== 'invited') {
      setError('Esta cuenta no está pendiente de activación.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (!name.trim()) {
      setError('El nombre del negocio es obligatorio.');
      return;
    }

    setLoading(true);

    // Si Firebase está configurado, creamos también la cuenta real.
    if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
      try {
        await auth.signUpWithEmail(email, password, name.trim());
      } catch (err) {
        const code = (err as { code?: string })?.code;
        if (code !== 'auth/email-already-in-use') {
          setError(auth.getErrorMessage(err as never));
          setLoading(false);
          return;
        }
      }
    }

    try {
      const business = findBusinessByEmail(email);
      if (!business) throw new Error('No encontramos la invitación.');

      updateBusiness(business.id, {
        accountStatus: 'activated',
        status: 'active',
        activatedAt: new Date().toISOString(),
        branding: {
          name: name.trim(),
          tagline: tagline.trim(),
          phone: phone.trim(),
          address: address.trim(),
        },
      });

      if (business.websiteId) {
        updateWebsite(business.websiteId, {
          status: 'published',
          branding: {
            name: name.trim(),
            tagline: tagline.trim(),
            phone: phone.trim(),
            address: address.trim(),
          },
        });
      }

      setActiveBusiness(business.id);
      router.push('/landing-panel');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo activar la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  if (!email) {
    return (
      <div className="animate-rise">
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-navy-500">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
          Activa tu acceso
        </span>
        <h1 className="mt-4 text-[clamp(2.2rem,5vw,3rem)] font-black uppercase leading-[0.92] tracking-[-0.045em] text-navy-950">
          Crea tu
          <br />
          contraseña
        </h1>
        <p className="mt-3 text-sm text-navy-600">
          Escribe el correo con el que Work2Job entregó tu página web.
        </p>
        <div className="mt-6 space-y-4">
          <Input
            label="Correo electrónico"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value.toLowerCase())}
            leftIcon={<Mail className="h-5 w-5" />}
          />
          <Button
            type="button"
            fullWidth
            size="lg"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => {
              if (email) router.push(`/auth/activar?email=${encodeURIComponent(email)}`);
            }}
          >
            Continuar
          </Button>
        </div>
      </div>
    );
  }

  if (accountStatus === 'missing') {
    return (
      <div className="animate-rise">
        <h1 className="text-2xl font-bold text-navy-950">No encontramos tu invitación</h1>
        <p className="mt-2 text-sm text-navy-600">
          El correo <strong>{email}</strong> no tiene una página web asignada. Verifica el correo o
          contacta a Work2Job.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <Button onClick={() => router.push('/auth/activar')}>Probar con otro correo</Button>
          <Link href="/auth/login" className="text-sm font-medium text-navy-950 hover:underline">
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  if (accountStatus === 'activated') {
    return (
      <div className="animate-rise text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
          <CheckCircle2 className="h-7 w-7 text-green-600" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-navy-950">Tu cuenta ya está activa</h1>
        <p className="mt-2 text-sm text-navy-600">
          Inicia sesión con {email} para entrar a tu panel.
        </p>
        <div className="mt-6">
          <Link href="/auth/login">
            <Button fullWidth size="lg">
              Iniciar sesión
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-rise">
      <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-navy-500">
        <span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
        Último paso
      </span>
      <h1 className="mt-4 text-[clamp(1.9rem,4vw,2.6rem)] font-black uppercase leading-[0.95] tracking-[-0.045em] text-navy-950">
        Crea tu contraseña
      </h1>
      <p className="mt-3 text-sm text-navy-600">
        Tu página web ya está lista. Crea tu contraseña y completa los datos que faltan para
        terminar tu sitio.
      </p>

      <div className="mt-4 flex items-center gap-2 rounded-lg border border-navy-200 bg-navy-50 p-3 text-sm text-navy-700">
        <Mail className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
        {email}
      </div>

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="rounded-xl border border-navy-100 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-500">
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Seguridad
          </p>
          <div className="mt-3 space-y-3">
            <Input
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              leftIcon={<Lock className="h-5 w-5" />}
              rightIcon={
                <button
                  type="button"
                  className="pointer-events-auto text-navy-400 hover:text-navy-700"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              }
              required
            />
            <Input
              label="Confirmar contraseña"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              leftIcon={<Lock className="h-5 w-5" />}
              required
            />
          </div>
        </div>

        <div className="rounded-xl border border-navy-100 p-4">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-500">
            <Store className="h-4 w-4" aria-hidden="true" />
            Datos de tu negocio
          </p>
          <div className="mt-3 space-y-3">
            <Input
              label="Nombre del negocio"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Café La Esquina"
              required
            />
            <Textarea
              label="Lema"
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
              placeholder="Ej. El mejor café de la ciudad."
              maxLength={120}
            />
            <Input
              label="Teléfono (opcional)"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+52 55 1234 5678"
            />
            <Input
              label="Dirección (opcional)"
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Calle, número, ciudad"
            />
          </div>
        </div>

        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={loading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          {loading ? 'Activando...' : 'Terminar mi página web'}
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-navy-600">
        ¿Ya tienes contraseña?{' '}
        <Link href="/auth/login" className="font-semibold text-navy-950 hover:underline">
          Inicia sesión
        </Link>
      </p>
    </div>
  );
}

export default function ActivatePage() {
  return (
    <Suspense
      fallback={<div className="animate-pulse-soft p-8 text-center text-navy-500">Cargando...</div>}
    >
      <ActivateContent />
    </Suspense>
  );
}
