/**
 * Work2Job - Next.js Middleware
 * Protección de rutas y manejo de autenticación a nivel de edge
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ============================================
// PUBLIC ROUTES (no auth required)
// ============================================

const PUBLIC_ROUTES = [
  '/',
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email',
  '/unauthorized',
  '/maintenance',
  '/api/health',
  '/api/webhooks/stripe',
  '/api/webhooks/mercadopago',
];

const PUBLIC_PREFIXES = [
  '/plantilla',
  '/giro',
  '/admin',
  '/landing-panel',
  '/constructor',
  '/_next',
  '/static',
  '/images',
  '/favicon.ico',
  '/robots.txt',
  '/sitemap.xml',
];

// ============================================
// PROTECTED ROUTES BY ROLE
// ============================================

const ROLE_ROUTES: Record<string, string[]> = {
  super_admin: ['/super-admin'],
  business_owner: ['/dashboard', '/website-builder', '/business-panel', '/customers', '/analytics', '/settings'],
  business_staff: ['/dashboard', '/business-panel', '/customers'],
  customer: ['/portal'],
};

// ============================================
// HELPER FUNCTIONS
// ============================================

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_ROUTES.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some(prefix => pathname.startsWith(prefix));
}

function getRequiredRole(pathname: string): string | null {
  for (const [role, routes] of Object.entries(ROLE_ROUTES)) {
    if (routes.some(route => pathname === route || pathname.startsWith(route + '/'))) {
      return role;
    }
  }
  return null;
}

function getRedirectUrl(request: NextRequest, target: string): string {
  const redirectUrl = new URL(target, request.url);
  redirectUrl.searchParams.set('redirect', request.nextUrl.pathname);
  return redirectUrl.toString();
}

// ============================================
// MIDDLEWARE
// ============================================

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permitir rutas públicas
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Verificar sesión via cookie de Firebase Auth
  // En producción, validar el token ID con Firebase Admin
  const sessionCookie = request.cookies.get('__session')?.value;
  const authToken = request.headers.get('authorization')?.replace('Bearer ', '');

  // En middleware edge, no podemos usar Firebase Admin directamente
  // La validación real se hace en el cliente via AuthContext y guards
  // Aquí solo hacemos redirecciones básicas basadas en cookies

  const hasAuth = !!sessionCookie || !!authToken;

  // Si no hay auth, redirigir a login
  if (!hasAuth) {
    const loginUrl = getRedirectUrl(request, '/auth/login');
    return NextResponse.redirect(loginUrl);
  }

  // Verificar rol requerido para la ruta
  const requiredRole = getRequiredRole(pathname);

  // Nota: La verificación completa de roles se hace en el cliente
  // via useMultiTenant y los RouteGuards, ya que necesitamos
  // los custom claims del token ID que no están disponibles en edge

  // Agregar headers de seguridad
  const response = NextResponse.next();

  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // CSP para rutas autenticadas
  if (hasAuth) {
    response.headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.google-analytics.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://*.firebaseio.com https://*.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com wss://*.firebaseio.com;"
    );
  }

  return response;
}

// ============================================
// MATCHER CONFIG
// ============================================

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!api|_next/static|_next/image|favicon.ico|public|.*\\.png$).*)',
  ],
};