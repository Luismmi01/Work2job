/**
 * Work2Job - Landing Page
 * Diseño editorial de alto contraste inspirado en campañas deportivas modernas.
 */

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Check } from 'lucide-react';

// ============================================
// DATA
// ============================================

const NAV_ITEMS = [
  { label: 'Plataforma', href: '#plataforma' },
  { label: 'Giros', href: '#giros' },
  { label: 'Diseño', href: '#diseno' },
  { label: 'Precios', href: '#precios' },
];

const GIROS = [
  {
    number: '01',
    name: 'Restaurantes',
    description: 'Menú digital, pedidos, mesas, reservas, cocina e inventario.',
    features: ['POS integrado', 'Reservas online', 'Pantalla de cocina'],
  },
  {
    number: '02',
    name: 'Gimnasios',
    description: 'Membresías, clases, reservas, control de acceso y CRM.',
    features: ['Gestión de socios', 'Clases y horarios', 'Cobro recurrente'],
  },
  {
    number: '03',
    name: 'Clínicas',
    description: 'Historia clínica, citas, recetas, telemedicina y facturación.',
    features: ['Expediente digital', 'Agenda médica', 'Telemedicina'],
  },
  {
    number: '04',
    name: 'Salones',
    description: 'Citas, catálogo de servicios, fidelización y punto de venta.',
    features: ['Agenda online', 'Catálogo de servicios', 'Recordatorios'],
  },
  {
    number: '05',
    name: 'Hoteles',
    description: 'Reservas, habitaciones, housekeeping, POS y channel manager.',
    features: ['Motor de reservas', 'Gestión de habitaciones', 'Channel manager'],
  },
  {
    number: '06',
    name: 'Inmobiliarias',
    description: 'Propiedades, CRM, visitas, contratos y portal de propietarios.',
    features: ['Portal de propiedades', 'CRM de clientes', 'Contratos digitales'],
  },
];

const FEATURES = [
  {
    number: '01',
    title: 'Sitio web y SaaS en una sola entrega',
    description: 'Tu presencia digital y la operación de tu negocio llegan juntas. Sin integraciones pendientes ni proveedores separados.',
  },
  {
    number: '02',
    title: 'Aislamiento total por negocio',
    description: 'Arquitectura multi-tenant con datos separados, reglas de acceso por rol y seguridad desde la base.',
  },
  {
    number: '03',
    title: 'Entrega en minutos, no semanas',
    description: 'El equipo de Work2Job configura, hereda y entrega el sitio y los módulos del giro listos para operar.',
  },
  {
    number: '04',
    title: 'Diseño que representa tu marca',
    description: 'Plantillas editoriales, tipografía sólida y un sistema visual consistente en cada punto de contacto.',
  },
];

const TEMPLATES = [
  { name: 'Restaurante', description: 'Carta, reservas y pedidos', tone: 'bg-navy-950' },
  { name: 'Gimnasio', description: 'Membresías y clases', tone: 'bg-navy-900' },
  { name: 'Clínica', description: 'Citas y expediente', tone: 'bg-navy-800' },
];

const PLANS = [
  {
    name: 'Starter',
    price: '0',
    description: 'Para empezar tu presencia digital.',
    features: ['1 sitio web', 'Plantillas base', 'SSL incluido', 'Analítica básica', 'Soporte por correo'],
    cta: 'Empezar gratis',
    href: '/auth/register',
    featured: false,
  },
  {
    name: 'Professional',
    price: '49',
    description: 'Para negocios que ya están operando.',
    features: ['5 sitios web', 'Módulo SaaS de tu giro', 'Reservas y pedidos online', 'Dominio personalizado', 'Analítica avanzada', 'Soporte prioritario'],
    cta: 'Comenzar',
    href: '/auth/register',
    featured: true,
  },
  {
    name: 'Enterprise',
    price: '199',
    description: 'Para empresas y agencias.',
    features: ['Sitios ilimitados', 'Todos los módulos SaaS', 'Multi-sede', 'SLA 99.9%', 'SSO / SAML', 'Account manager'],
    cta: 'Contactar ventas',
    href: '/contact',
    featured: false,
  },
];

const FOOTER_LINKS = {
  Producto: [
    { label: 'Plataforma', href: '#plataforma' },
    { label: 'Giros', href: '#giros' },
    { label: 'Diseño', href: '#diseno' },
    { label: 'Precios', href: '#precios' },
  ],
  Empresa: [
    { label: 'Sobre nosotros', href: '#about' },
    { label: 'Contacto', href: '/contact' },
    { label: 'Carreras', href: '#careers' },
    { label: 'Prensa', href: '#press' },
  ],
  Recursos: [
    { label: 'Documentación', href: '#docs' },
    { label: 'API', href: '#api' },
    { label: 'Comunidad', href: '#community' },
    { label: 'Estado', href: '#status' },
  ],
  Legal: [
    { label: 'Privacidad', href: '/privacy' },
    { label: 'Términos', href: '/terms' },
    { label: 'Cookies', href: '/cookies' },
    { label: 'Seguridad', href: '/security' },
  ],
};

// ============================================
// SHARED
// ============================================

function Wordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span
      className={`font-black uppercase tracking-[-0.06em] leading-none ${
        inverse ? 'text-white' : 'text-navy-950'
      }`}
    >
      Work2Job
    </span>
  );
}

function Eyebrow({ children, inverse = false }: { children: React.ReactNode; inverse?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] ${
        inverse ? 'text-white' : 'text-navy-500'
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent-500" aria-hidden="true" />
      {children}
    </span>
  );
}

// ============================================
// HEADER
// ============================================

function Header() {
  return (
    <header className="sticky top-0 z-50">
      <div className="bg-navy-950 text-white">
        <p className="container-page py-2 text-center text-[10px] font-medium uppercase tracking-[0.24em] text-white">
          Sitio web + software para tu giro. Entrega en minutos.
        </p>
      </div>

      <div className="border-b border-navy-100 bg-white/95 backdrop-blur">
        <nav
          className="container-page flex h-16 items-center justify-between gap-6"
          aria-label="Navegación principal"
        >
          <Link href="/" className="flex items-center gap-2" aria-label="Work2Job, inicio">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-950 text-[11px] font-black text-white">
              W2
            </span>
            <Wordmark />
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-navy-600 transition-colors hover:text-navy-950"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-navy-600 transition-colors hover:text-navy-950 sm:block"
            >
              Iniciar sesión
            </Link>
            <Link
              href="/auth/register"
              className="inline-flex items-center gap-2 rounded-full bg-navy-950 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-navy-800"
            >
              Empezar
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

// ============================================
// HERO
// ============================================

function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white" aria-labelledby="hero-title">
      <div className="container-page relative pb-10 pt-10 sm:pt-14 lg:pb-16 lg:pt-16">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <div className="animate-rise">
              <Eyebrow inverse>Plataforma multi-tenant</Eyebrow>
            </div>

            <h1
              id="hero-title"
              className="animate-rise anim-delay-1 mt-6 text-[clamp(3.4rem,8.4vw,7.4rem)] font-black uppercase leading-[0.86] tracking-[-0.05em] text-white"
            >
              No solo
              <br />
              una web.
              <br />
              <span className="text-accent-400">Tu negocio</span>
              <br />
              completo.
            </h1>

            <p className="animate-rise anim-delay-2 mt-6 max-w-xl text-base leading-relaxed text-white sm:text-lg">
              Work2Job une un sitio web profesional con el software exacto que tu giro necesita para
              operar. Reservas, pedidos, inventario y clientes, desde el primer día.
            </p>

            <div className="animate-rise anim-delay-3 mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-navy-950 transition-colors hover:bg-navy-100"
              >
                Empezar gratis
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#plataforma"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-white hover:bg-white/5"
              >
                Ver la plataforma
              </Link>
            </div>

            <p className="animate-rise anim-delay-4 mt-5 text-[11px] uppercase tracking-[0.18em] text-white">
              Sin tarjeta de crédito · Configuración en 5 minutos
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="animate-float relative mx-auto max-w-md lg:ml-auto">
              <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-2">
                <div className="overflow-hidden rounded-[22px] bg-white">
                  <div className="flex items-center justify-between border-b border-navy-100 px-4 py-3">
                    <div className="flex gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-navy-200" />
                      <span className="h-2 w-2 rounded-full bg-navy-200" />
                      <span className="h-2 w-2 rounded-full bg-navy-200" />
                    </div>
                    <span className="text-[9px] font-medium uppercase tracking-[0.16em] text-navy-400">
                      work2job / panel
                    </span>
                  </div>

                  <div className="grid grid-cols-[76px_1fr]">
                    <div className="border-r border-navy-100 bg-navy-50 p-3">
                      <div className="h-6 w-6 rounded-full bg-navy-950" />
                      <div className="mt-5 space-y-2" aria-hidden="true">
                        <div className="h-1.5 w-full rounded-full bg-navy-200" />
                        <div className="h-1.5 w-4/5 rounded-full bg-navy-200" />
                        <div className="h-1.5 w-full rounded-full bg-navy-200" />
                        <div className="h-1.5 w-3/5 rounded-full bg-navy-200" />
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-navy-400">
                            Ingresos de hoy
                          </p>
                          <p className="mt-1 text-2xl font-black tracking-[-0.04em] text-navy-950">
                            $12,480
                          </p>
                        </div>
                        <span className="rounded-full bg-accent-100 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-accent-800">
                          +18.4%
                        </span>
                      </div>

                      <div className="mt-4 flex h-20 items-end gap-1.5" aria-hidden="true">
                        {[38, 52, 44, 68, 58, 82, 74, 96, 88, 100].map((height, index) => (
                          <div
                            key={index}
                            className="flex-1 rounded-t-sm bg-navy-950"
                            style={{ height: `${height}%`, opacity: 0.18 + index * 0.08 }}
                          />
                        ))}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <div className="rounded-lg border border-navy-100 p-3">
                          <p className="text-[8px] uppercase tracking-[0.14em] text-navy-400">
                            Reservas
                          </p>
                          <p className="mt-1 text-lg font-bold text-navy-950">24</p>
                        </div>
                        <div className="rounded-lg border border-navy-100 p-3">
                          <p className="text-[8px] uppercase tracking-[0.14em] text-navy-400">
                            Clientes
                          </p>
                          <p className="mt-1 text-lg font-bold text-navy-950">1,208</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 -left-4 rounded-full bg-accent-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.14em] text-navy-950 sm:-left-6">
                Listo para operar
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page reveal grid grid-cols-2 gap-6 py-6 sm:grid-cols-4">
          {[
            ['06', 'Giros especializados'],
            ['5 min', 'Tiempo de entrega'],
            ['99.9%', 'Disponibilidad'],
            ['24/7', 'Operación continua'],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="text-2xl font-black tracking-[-0.04em] text-white sm:text-3xl">{value}</p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// MANIFESTO / FEATURES
// ============================================

function Manifesto() {
  return (
    <section id="plataforma" className="bg-white py-12 sm:py-16 lg:py-20" aria-labelledby="platform-title">
      <div className="container-page reveal">
        <div className="grid gap-8 border-b border-navy-200 pb-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow>La plataforma</Eyebrow>
            <h2
              id="platform-title"
              className="mt-5 text-[clamp(2.6rem,5.6vw,5rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-navy-950"
            >
              Una plataforma.
              <br />
              Seis formas de operar.
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="max-w-sm text-sm leading-relaxed text-navy-600 sm:text-base">
              No es software genérico adaptado a tu industria. Es un sistema construido para la
              operación real de tu giro, con la misma identidad visual en el sitio y en el panel.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2">
          {FEATURES.map((feature) => (
            <article
              key={feature.number}
              className="group border-b border-navy-200 py-6 lg:px-8 lg:odd:border-r lg:odd:pl-0 lg:even:pr-0"
            >
              <div className="flex items-start gap-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-navy-400">
                  {feature.number}
                </span>
                <div>
                  <h3 className="text-lg font-bold tracking-[-0.02em] text-navy-950 sm:text-xl">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-navy-600">
                    {feature.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// GIROS
// ============================================

function Giros() {
  return (
    <section id="giros" className="bg-navy-50 py-12 sm:py-16 lg:py-20" aria-labelledby="giros-title">
      <div className="container-page reveal">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Especialización</Eyebrow>
            <h2
              id="giros-title"
              className="mt-5 text-[clamp(2.6rem,5.6vw,5rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-navy-950"
            >
              Hecho para
              <br />
              tu giro.
            </h2>
          </div>
          <Link
            href="/giros"
            className="inline-flex items-center gap-2 self-start text-[11px] font-bold uppercase tracking-[0.18em] text-navy-950 hover:underline sm:self-auto"
          >
            Ver todos los giros
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid gap-px overflow-hidden border border-navy-200 bg-navy-200 sm:grid-cols-2 lg:grid-cols-3">
          {GIROS.map((giro) => (
            <Link
              key={giro.number}
              href={`/giro/${giro.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`}
              className="group flex min-h-[260px] flex-col bg-white p-6 transition-colors duration-300 hover:bg-navy-950 hover-lift"
            >
              <div className="flex items-start justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-navy-400 transition-colors group-hover:text-white">
                  {giro.number}
                </span>
                <ArrowUpRight
                  className="h-5 w-5 text-navy-300 transition-colors group-hover:text-accent-400"
                  aria-hidden="true"
                />
              </div>

              <h3 className="mt-8 text-3xl font-black uppercase tracking-[-0.04em] text-navy-950 transition-colors group-hover:text-white">
                {giro.name}
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-navy-600 transition-colors group-hover:text-white">
                {giro.description}
              </p>

              <ul className="mt-auto space-y-1.5 pt-6" role="list">
                {giro.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-navy-500 transition-colors group-hover:text-white"
                  >
                    <span className="h-1 w-1 rounded-full bg-accent-500" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// SHOWCASE / DESIGN
// ============================================

function Showcase() {
  return (
    <section id="diseno" className="bg-white py-12 sm:py-16 lg:py-20" aria-labelledby="design-title">
      <div className="container-page reveal">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>Sistema de diseño</Eyebrow>
            <h2
              id="design-title"
              className="mt-5 text-[clamp(2.6rem,5.6vw,5rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-navy-950"
            >
              Tu marca.
              <br />
              Sin ruido.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-sm text-sm leading-relaxed text-navy-600 sm:text-base">
              Tipografía sólida, retícula estricta y un solo acento de color. Plantillas que se
              adaptan a tu negocio sin perder claridad ni velocidad.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {TEMPLATES.map((template, index) => (
            <article key={template.name} className="group">
              <div
                className={`relative flex aspect-[4/5] flex-col justify-between overflow-hidden ${template.tone} p-6 text-white hover-lift`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                    Plantilla / 0{index + 1}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-accent-400" aria-hidden="true" />
                </div>

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50">
                    Work2Job
                  </p>
                  <p className="mt-2 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em]">
                    {template.name}
                  </p>
                  <p className="mt-3 text-xs uppercase tracking-[0.14em] text-white/60">
                    {template.description}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/15 pt-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                    Ver diseño
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// PRICING
// ============================================

function Pricing() {
  return (
    <section id="precios" className="bg-navy-50 py-12 sm:py-16 lg:py-20" aria-labelledby="pricing-title">
      <div className="container-page reveal">
        <div className="max-w-3xl">
          <Eyebrow>Precios</Eyebrow>
          <h2
            id="pricing-title"
            className="mt-5 text-[clamp(2.6rem,5.6vw,5rem)] font-black uppercase leading-[0.9] tracking-[-0.045em] text-navy-950"
          >
            Sin letras
            <br />
            pequeñas.
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-navy-600 sm:text-base">
            Todos los planes incluyen sitio web, SSL y la base para operar. Elige según el tamaño de
            tu negocio y cambia cuando quieras.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`flex flex-col p-6 hover-lift ${
                plan.featured
                  ? 'bg-navy-950 text-white'
                  : 'border border-navy-200 bg-white text-navy-950'
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <h3
                  className={`text-lg font-black uppercase tracking-[-0.02em] ${
                    plan.featured ? 'text-white' : 'text-navy-950'
                  }`}
                >
                  {plan.name}
                </h3>
                {plan.featured && (
                  <span className="rounded-full bg-accent-500 px-3 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-navy-950">
                    Más elegido
                  </span>
                )}
              </div>

              <p
                className={`mt-2 text-sm leading-relaxed ${
                  plan.featured ? 'text-white' : 'text-navy-600'
                }`}
              >
                {plan.description}
              </p>

              <div className="mt-5 flex items-end gap-1">
                <span className="text-5xl font-black tracking-[-0.05em]">${plan.price}</span>
                <span
                  className={`pb-1 text-[11px] font-medium uppercase tracking-[0.14em] ${
                    plan.featured ? 'text-white' : 'text-navy-500'
                  }`}
                >
                  / mes
                </span>
              </div>

              <ul className="mt-5 flex-1 space-y-3 border-t pt-6" role="list" style={{ borderColor: plan.featured ? 'rgba(255,255,255,0.12)' : '#bccadf' }}>
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        plan.featured ? 'text-accent-400' : 'text-navy-950'
                      }`}
                      aria-hidden="true"
                    />
                    <span className={plan.featured ? 'text-white' : 'text-navy-600'}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] transition-colors ${
                  plan.featured
                    ? 'bg-white text-navy-950 hover:bg-navy-100'
                    : 'bg-navy-950 text-white hover:bg-navy-800'
                }`}
              >
                {plan.cta}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================
// CTA
// ============================================

function CallToAction() {
  return (
    <section id="demo" className="bg-navy-950 py-14 text-white sm:py-16 lg:py-20" aria-labelledby="cta-title">
      <div className="container-page reveal">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow inverse>Trabajando juntos</Eyebrow>
            <h2
              id="cta-title"
              className="mt-6 text-[clamp(3rem,8vw,7rem)] font-black uppercase leading-[0.86] tracking-[-0.05em] text-white"
            >
              <span className="text-accent-400">Tu negocio</span>
              <br />
              empieza hoy.
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="text-sm leading-relaxed text-white sm:text-base">
              Crea tu cuenta, elige tu giro y deja que Work2Job prepare el sitio y el software. Sin
              tarjeta de crédito.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent-500 px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-navy-950 transition-colors hover:bg-accent-400"
              >
                Crear mi cuenta
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-white"
              >
                Hablar con ventas
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================
// FOOTER
// ============================================

function Footer() {
  return (
    <footer className="bg-navy-950 text-white" role="contentinfo">
      <div className="container-page pt-8 sm:pt-10">
        <div className="grid gap-6 border-b border-white/10 pb-8 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-2" aria-label="Work2Job, inicio">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[11px] font-black text-navy-950">
                W2
              </span>
              <Wordmark inverse />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white">
              Sitios web y software especializado por giro. Trabajando juntos para que{' '}
              <span className="text-accent-400">tu negocio</span> opere mejor.
            </p>
          </div>

          {Object.entries(FOOTER_LINKS).map(([category, links]) => (
            <div key={category}>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-white">
                {category}
              </h3>
              <ul className="mt-3 space-y-2" role="list">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-white transition-colors hover:text-accent-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] uppercase tracking-[0.14em] text-white">
            © {new Date().getFullYear()} Work2Job. Todos los derechos reservados.
          </p>
          <div className="flex gap-5 text-[11px] uppercase tracking-[0.14em] text-white">
            <Link href="/privacy" className="transition-colors hover:text-accent-400">Privacidad</Link>
            <Link href="/terms" className="transition-colors hover:text-accent-400">Términos</Link>
            <Link href="/cookies" className="transition-colors hover:text-accent-400">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ============================================
// PAGE
// ============================================

export default function LandingPage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <Hero />
        <Manifesto />
        <Giros />
        <Showcase />
        <Pricing />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
