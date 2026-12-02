/**
 * Work2Job - Login Page
 */

'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { auth } from '@/core/auth/firebase-auth';
import { findBusinessByEmail } from '@/core/admin/business-store';
import { Mail, Lock, Eye, EyeOff, ArrowRight, KeyRound } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Correo electrónico inválido'),
  password: z.string().optional(),
  remember: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.95H1.26v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.26a12 12 0 0 0 0 10.78l4.01-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.44-3.44A11.98 11.98 0 0 0 12 0 12 12 0 0 0 1.26 6.61l4.01 3.1C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || '/dashboard';
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailValue, setEmailValue] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { remember: true },
  });

  const emailRegistration = register('email');
  const invitedBusiness = emailValue ? findBusinessByEmail(emailValue) : undefined;
  const needsActivation = invitedBusiness?.accountStatus === 'invited';

  const onSubmit = async (data: LoginForm) => {
    const business = findBusinessByEmail(data.email);
    if (business?.accountStatus === 'invited') {
      router.push(`/auth/activar?email=${encodeURIComponent(business.email)}`);
      return;
    }

    if (!data.password || data.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await auth.signInWithEmail(data.email, data.password, data.remember ? 'local' : 'session');
      router.push(redirect);
      router.refresh();
    } catch (err) {
      setError(auth.getErrorMessage(err as any));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await auth.signInWithGoogle('local');
      router.push(redirect);
      router.refresh();
    } catch (err) {
      setError(auth.getErrorMessage(err as any));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-rise">
      <div>
        <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-navy-500">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
          Acceso clientes
        </span>
        <h1 className="mt-4 text-[clamp(2.2rem,5vw,3rem)] font-black uppercase leading-[0.92] tracking-[-0.045em] text-navy-950">
          Iniciar
          <br />
          sesión
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-navy-600">
          Accede a tu panel para gestionar tu negocio, tus reservas y tus clientes.
        </p>
      </div>

      {error && (
        <div
          className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <Input
          label="Correo electrónico"
          type="email"
          placeholder="tu@email.com"
          autoComplete="email"
          leftIcon={<Mail className="h-5 w-5" />}
          error={errors.email?.message}
          {...emailRegistration}
          onChange={(event) => {
            emailRegistration.onChange(event);
            setEmailValue(event.target.value);
          }}
        />

        {needsActivation && invitedBusiness && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            <p className="flex items-center gap-2 font-medium">
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              Tu página web ya está lista
            </p>
            <p className="mt-1">
              Este correo fue registrado por Work2Job. Crea tu contraseña y completa los datos
              faltantes para terminar tu página web.
            </p>
            <Link
              href={`/auth/activar?email=${encodeURIComponent(invitedBusiness.email)}`}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-navy-950 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800"
            >
              Crear mi contraseña
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        {!needsActivation && (
          <Input
            label="Contraseña"
            type={showPassword ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="current-password"
            leftIcon={<Lock className="h-5 w-5" />}
            rightIcon={
              <button
                type="button"
                className="pointer-events-auto text-navy-400 transition-colors hover:text-navy-700"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            }
            error={errors.password?.message}
            {...register('password')}
          />
        )}

        <div className="flex items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500"
              {...register('remember')}
            />
            <span className="text-sm text-navy-600">Recordarme</span>
          </label>
          <Link
            href="/auth/forgot-password"
            className="text-sm font-medium text-navy-600 transition-colors hover:text-navy-950"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <Button
          type="submit"
          className="w-full text-[11px] font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-navy-950/20"
          size="lg"
          loading={loading}
          rightIcon={<ArrowRight className="h-4 w-4" />}
        >
          {needsActivation
            ? 'Crear mi contraseña'
            : loading
              ? 'Iniciando sesión...'
              : 'Iniciar sesión'}
        </Button>
      </form>

      <div className="relative my-7">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-navy-200" />
        </div>
        <div className="relative flex justify-center text-[11px] uppercase tracking-[0.16em]">
          <span className="bg-white px-4 text-navy-400">O continúa con</span>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full text-[11px] font-bold uppercase tracking-[0.16em]"
        size="lg"
        onClick={handleGoogleSignIn}
        disabled={loading}
        leftIcon={<GoogleIcon />}
      >
        Continuar con Google
      </Button>

      <p className="mt-7 text-center text-sm text-navy-600">
        ¿No tienes cuenta?{' '}
        <Link
          href="/auth/register"
          className="font-semibold text-navy-950 underline-offset-4 transition-colors hover:text-brand-700 hover:underline"
        >
          Regístrate gratis
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<div className="animate-pulse-soft p-8 text-center text-navy-500">Cargando...</div>}
    >
      <LoginContent />
    </Suspense>
  );
}
