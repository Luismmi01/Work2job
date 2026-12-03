/** @type {import('next').NextConfig} */
const nextConfig = {
  // Fecha de build compartida por servidor y cliente: evita que los datos de
  // demostración cambien entre el HTML prerenderizado y la hidratación.
  env: {
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  },
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ['lucide-react', '@headlessui/react'],
  },
  images: {
    domains: ['firebasestorage.googleapis.com', 'lh3.googleusercontent.com'],
    formats: ['image/avif', 'image/webp'],
  },
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        // SAMEORIGIN permite incrustar el constructor dentro de la app
        // (mismo origen) sin abrirlo a terceros.
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    },
  ],
}

module.exports = nextConfig