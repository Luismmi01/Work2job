/**
 * Work2Job - Auth Layout
 * Layout split-screen para autenticación (login, register, etc.)
 */

import React, { ReactNode } from 'react';
import Link from 'next/link';

const AUTH_STATS = [
  ['5 min', 'Configuración'],
  ['06', 'Giros'],
  ['99.9%', 'Disponibilidad'],
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Panel de marca */}
      <aside className="relative hidden overflow-hidden bg-navy-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <Link href="/" className="relative flex items-center gap-2" aria-label="Work2Job, inicio">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[11px] font-black text-navy-950">
            W2
          </span>
          <span className="font-black uppercase leading-none tracking-[-0.06em] text-white">
            Work2Job
          </span>
        </Link>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" aria-hidden="true" />
            Trabajando juntos
          </span>
          <h2 className="animate-rise mt-5 text-[clamp(2.6rem,4.2vw,3.8rem)] font-black uppercase leading-[0.9] tracking-[-0.045em]">
            <span className="text-accent-400">Tu negocio</span>,
            <br />
            listo para
            <br />
            <span className="text-accent-400">operar.</span>
          </h2>
          <p className="animate-rise anim-delay-1 mt-5 max-w-sm text-sm leading-relaxed text-white">
            Sitio web profesional y software especializado para tu giro, con la misma identidad en
            cada punto de contacto.
          </p>
        </div>

        <div className="relative grid grid-cols-3 gap-6 border-t border-white/10 pt-6">
          {AUTH_STATS.map(([value, label]) => (
            <div key={label}>
              <p className="text-2xl font-black tracking-[-0.04em]">{value}</p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white">
                {label}
              </p>
            </div>
          ))}
        </div>
      </aside>

      {/* Contenido */}
      <div className="flex min-h-screen flex-col lg:min-h-0">
        <header className="px-4 py-5 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-bold text-navy-950 lg:hidden"
              aria-label="Work2Job - Inicio"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-950 text-[10px] font-black text-white">
                W2
              </span>
              <span className="font-black uppercase tracking-[-0.06em]">Work2Job</span>
            </Link>
            <Link
              href="/"
              className="ml-auto text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-500 transition-colors hover:text-navy-950"
            >
              Volver al inicio
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </main>

        <footer className="px-4 py-6 text-center text-[11px] uppercase tracking-[0.14em] text-navy-400 sm:px-8">
          <p>© {new Date().getFullYear()} Work2Job. Trabajando juntos.</p>
          <div className="mt-2 flex justify-center gap-4">
            <a href="/privacy" className="transition-colors hover:text-navy-700">
              Privacidad
            </a>
            <a href="/terms" className="transition-colors hover:text-navy-700">
              Términos
            </a>
            <a href="/cookies" className="transition-colors hover:text-navy-700">
              Cookies
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
