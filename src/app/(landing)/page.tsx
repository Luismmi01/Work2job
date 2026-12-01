/**
 * Work2Job - Landing Page
 * Diseño editorial de alto contraste inspirado en campañas deportivas modernas.
 */

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, ArrowRight, Check } from 'lucide-react';
import { PanelsSection } from '@/components/landing/PanelsSection';

// ============================================
// DATA
// ============================================

const NAV_ITEMS = [
  { label: 'Plataforma', href: '#plataforma' },
  { label: 'Paneles', href: '#paneles' },
  { label: 'Precios', href: '#precios' },
];

const FEATURES = [
  {
    number: '01',
    title: 'Tu landing page con tu marca',
    description: 'Logo, nombre y lema en una página web profesional, lista para presentar tu negocio en internet.',
  },
  {
    number: '02',
    title: 'Un panel simple de usar',
    description: 'Sin herramientas complicadas. Configura los datos de tu negocio y revisa tu suscripción desde un solo lugar.',
  },
  {
    number: '03',
    title: 'Analítica de visitas',
    description: 'Consulta cuántas personas entraron a tu página hoy, en los últimos 7 días y durante el último mes.',
  },
  {
    number: '04',
    title: 'Crece cuando quieras',
    description: 'Empezamos con presencia web. Nuevos paneles se irán habilitando y verás aquí los que estén disponibles.',
  },
];

const PLAN_INCLUDES = [
  'Landing page con logo, nombre y lema',
  'Panel de negocio',
  'Analítica de visitas',
  'Suscripción desde el panel',
  'Editor web (próximamente)',
];

const PLANS = [
  {
    name: 'Presencia Web',
    price: 'Por definir',
    description: 'Para negocios que solo necesitan una página web profesional.',
    features: PLAN_INCLUDES,
    cta: 'Crear mi cuenta',
    href: '/auth/register',
    featured: true,
  },
];

const FOOTER_LINKS = {
  Producto: [
    { label: 'Plataforma', href: '#plataforma' },
    { label: 'Paneles', href: '#paneles' },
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
          Tu página web profesional, sin complicaciones.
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
              <Eyebrow inverse>Presencia web para tu negocio</Eyebrow>
            </div>

            <h1
              id="hero-title"
              className="animate-rise anim-delay-1 mt-6 text-[clamp(3.4rem,8.4vw,7.4rem)] font-black uppercase leading-[0.86] tracking-[-0.05em] text-white"
            >
              Tu negocio.
              <br />
              En internet.
              <br />
              <span className="text-accent-400">Sin complicaciones.</span>
            </h1>

            <p className="animate-rise anim-delay-2 mt-6 max-w-xl text-base leading-relaxed text-white sm:text-lg">
              Work2Job crea la landing page de tu negocio y te da un panel simple para configurar
              tu marca, revisar tu suscripción y ver cuántas personas visitan tu página.
            </p>

            <div className="animate-rise anim-delay-3 mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-navy-950 transition-colors hover:bg-navy-100"
              >
                Crear mi cuenta
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="#paneles"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-white hover:bg-white/5"
              >
                Ver paneles
              </Link>
            </div>

            <p className="animate-rise anim-delay-4 mt-5 text-[11px] uppercase tracking-[0.18em] text-white">
              Panel de demostración disponible · Configuración en 5 minutos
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
                      work2job / landing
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
                            Visitas de hoy
                          </p>
                          <p className="mt-1 text-2xl font-black tracking-[-0.04em] text-navy-950">
                            128
                          </p>
                        </div>
                        <span className="rounded-full bg-accent-100 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-accent-800">
                          En vivo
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
                            Últimos 7 días
                          </p>
                          <p className="mt-1 text-lg font-bold text-navy-950">842</p>
                        </div>
                        <div className="rounded-lg border border-navy-100 p-3">
                          <p className="text-[8px] uppercase tracking-[0.14em] text-navy-400">
                            Último mes
                          </p>
                          <p className="mt-1 text-lg font-bold text-navy-950">3,196</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 -left-4 rounded-full bg-accent-500 px-4 py-2 text-[10px] font-black uppercase tracking-[0.14em] text-navy-950 sm:-left-6">
                Tu web, lista
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page reveal grid grid-cols-2 gap-6 py-6 sm:grid-cols-4">
          {[
            ['01', 'Panel disponible'],
            ['5 min', 'Configuración inicial'],
            ['Por definir', 'Costo del plan'],
            ['Pronto', 'Nuevos paneles'],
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
              Tu web lista.
            </h2>
          </div>
          <div className="lg:col-span-4">
            <p className="max-w-sm text-sm leading-relaxed text-navy-600 sm:text-base">
              Sin software genérico ni herramientas que no necesitas. Un panel claro para tu
              presencia web, con tu identidad y la información de tu negocio.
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
            Un solo plan de presencia web. El costo se definirá pronto; mientras tanto puedes
            explorar el panel de demostración con datos de ejemplo.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:max-w-xl">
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
                <span className="text-5xl font-black tracking-[-0.05em]">{plan.price}</span>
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
              Crea tu cuenta y configura tu landing page con tu logo, nombre y lema. Un panel simple
              para tu presencia web, con analítica de visitas incluida.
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
                href="#paneles"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white transition-colors hover:border-white"
              >
                Ver paneles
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
              Landing pages para negocios que quieren presencia web. Trabajando juntos para que{' '}
              <span className="text-accent-400">tu negocio</span> esté en internet.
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
        <PanelsSection />
        <Manifesto />
        <Pricing />
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
