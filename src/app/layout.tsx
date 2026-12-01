/**
 * Work2Job - Root Layout
 * Único layout raíz con <html> y <body> para toda la aplicación
 */

import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://work2job.com'),
  title: {
    default: 'Work2Job - Sitios web con SaaS especializado por giro | Trabajando juntos',
    template: '%s | Work2Job',
  },
  description: 'Plataforma multi-tenant que combina sitios web profesionales con software SaaS especializado para tu giro de negocio. Restaurantes, gimnasios, clínicas, salones y más.',
  keywords: ['SaaS multi-tenant', 'sitios web', 'restaurantes', 'gimnasios', 'clinicas', 'salones de belleza', 'software especializado', 'Work2Job'],
  authors: [{ name: 'Work2Job' }],
  creator: 'Work2Job',
  publisher: 'Work2Job',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'es_MX',
    url: 'https://work2job.com',
    siteName: 'Work2Job',
    title: 'Work2Job - Trabajando juntos',
    description: 'Sitios web con SaaS especializado por giro de negocio',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Work2Job - Trabajando juntos',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Work2Job - Trabajando juntos',
    description: 'Sitios web con SaaS especializado por giro de negocio',
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#0A2540',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${inter.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://firebasestorage.googleapis.com" />
      </head>
      <body className="bg-white text-navy-950 min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-navy-950 focus:text-white focus:rounded-lg"
        >
          Saltar al contenido principal
        </a>
        {children}
      </body>
    </html>
  );
}
