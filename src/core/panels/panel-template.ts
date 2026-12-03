/**
 * Work2Job - Business Panel Template
 *
 * Plantilla única para los paneles de negocio. Cada giro/panel declara su
 * configuración y hereda de aquí la navegación, las rutas y los servicios
 * base (perfil, editor, pagos y analítica).
 *
 * Para crear un panel nuevo:
 *   1. Registra su configuración con createBusinessPanelConfig().
 *   2. Crea su carpeta de rutas reutilizando <BusinessPanelLayout>.
 *   3. Añade sus módulos exclusivos en core/site-builder/modules.ts.
 */

import type { LucideIcon } from 'lucide-react';
import { BarChart3, CreditCard, Globe, Home, LayoutTemplate, Store } from 'lucide-react';

export type PanelFeatureId = 'profile' | 'editor' | 'payments' | 'analytics';

export type PaymentProviderId = 'manual' | 'stripe' | 'mercadopago';

export interface BusinessPanelNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  feature: PanelFeatureId;
}

export interface BusinessPanelRouteMap {
  home: string;
  profile: string;
  editor: string;
  payments: string;
  analytics: string;
}

export interface BusinessPanelPaymentConfig {
  enabled: boolean;
  provider: PaymentProviderId;
  currency: string;
  /** Métodos visibles en la página de pagos. */
  methods: Array<'card' | 'transfer' | 'cash'>;
}

export interface BusinessPanelDomainConfig {
  enabled: boolean;
  /** Requiere que el negocio tenga un plan activo. */
  requiresActivePlan: boolean;
}

export interface BusinessPanelPlanConfig {
  name: string;
  description: string;
  includes: string[];
}

/** Metadatos que usa el panel de administración para listar el panel. */
export interface BusinessPanelAdminConfig {
  icon: LucideIcon;
  /** Público objetivo que se muestra en el admin. */
  audience: string;
  /** Módulo SaaS asociado (landing-page, restaurante, ...). */
  moduleId: string;
  defaultStatus: 'active' | 'coming_soon' | 'inactive';
}

export interface BusinessPanelConfig {
  id: string;
  /** Giro del negocio (restaurante, gimnasio, landing...). */
  giro: string;
  name: string;
  description: string;
  basePath: string;
  plan: BusinessPanelPlanConfig;
  features: PanelFeatureId[];
  routes: BusinessPanelRouteMap;
  nav: BusinessPanelNavItem[];
  editorPanelId: string;
  payments: BusinessPanelPaymentConfig;
  domain: BusinessPanelDomainConfig;
  /** Módulos base del editor web que hereda este panel. */
  editorModuleIds: string[];
  admin: BusinessPanelAdminConfig;
}

// ============================================
// BASE DE LA PLANTILLA
// ============================================

export const BASE_PANEL_FEATURES: PanelFeatureId[] = [
  'profile',
  'editor',
  'payments',
  'analytics',
];

export const PANEL_TEMPLATE_VERSION = 1;

const FEATURE_DEFINITIONS: Record<
  PanelFeatureId,
  { label: string; icon: LucideIcon; path: keyof BusinessPanelRouteMap; exact?: boolean }
> = {
  profile: { label: 'Mi negocio', icon: Store, path: 'profile' },
  editor: { label: 'Editor web', icon: LayoutTemplate, path: 'editor' },
  payments: { label: 'Pagos', icon: CreditCard, path: 'payments' },
  analytics: { label: 'Analítica', icon: BarChart3, path: 'analytics' },
};

export function buildPanelRoutes(basePath: string, editorPanelId: string): BusinessPanelRouteMap {
  return {
    home: basePath,
    profile: `${basePath}/negocio`,
    editor: `/constructor?panel=${editorPanelId}`,
    payments: `${basePath}/pagos`,
    analytics: `${basePath}/analitica`,
  };
}

export function buildPanelNavigation(
  routes: BusinessPanelRouteMap,
  features: PanelFeatureId[]
): BusinessPanelNavItem[] {
  const nav: BusinessPanelNavItem[] = [
    { href: routes.home, label: 'Inicio', icon: Home, exact: true, feature: 'profile' },
  ];

  for (const feature of features) {
    const definition = FEATURE_DEFINITIONS[feature];
    if (!definition) continue;
    const href = routes[definition.path];
    if (!href) continue;
    nav.push({
      href,
      label: definition.label,
      icon: definition.icon,
      exact: definition.path === 'home',
      feature,
    });
  }

  return nav;
}

export type NewBusinessPanelConfig = Pick<BusinessPanelConfig, 'id' | 'giro' | 'name'> &
  Partial<
    Omit<BusinessPanelConfig, 'id' | 'giro' | 'name' | 'routes' | 'nav' | 'features' | 'admin'>
  > & {
    features?: PanelFeatureId[];
    basePath?: string;
    editorPanelId?: string;
    routes?: Partial<BusinessPanelRouteMap>;
    nav?: BusinessPanelNavItem[];
    admin?: Partial<BusinessPanelAdminConfig>;
  };

/**
 * Crea una configuración de panel heredando la plantilla base.
 * Los paneles nuevos solo declaran lo que cambia.
 */
export function createBusinessPanelConfig(input: NewBusinessPanelConfig): BusinessPanelConfig {
  const basePath = input.basePath ?? `/${input.id}-panel`;
  const editorPanelId = input.editorPanelId ?? input.id;
  const features = input.features ?? BASE_PANEL_FEATURES;

  const routes: BusinessPanelRouteMap = {
    ...buildPanelRoutes(basePath, editorPanelId),
    ...input.routes,
  };

  return {
    id: input.id,
    giro: input.giro,
    name: input.name,
    description: input.description ?? '',
    basePath: routes.home,
    plan: input.plan ?? {
      name: input.name,
      description: 'Plan de presencia web con editor y pagos.',
      includes: ['Página web', 'Editor visual', 'Pagos en línea'],
    },
    features,
    routes,
    nav: input.nav ?? buildPanelNavigation(routes, features),
    editorPanelId,
    payments: input.payments ?? {
      enabled: true,
      provider: 'manual',
      currency: 'MXN',
      methods: ['card', 'transfer'],
    },
    domain: input.domain ?? { enabled: true, requiresActivePlan: true },
    editorModuleIds: input.editorModuleIds ?? [],
    admin: {
      icon: Globe,
      audience: input.description || `Negocios del giro ${input.giro}`,
      moduleId: input.id,
      defaultStatus: 'coming_soon',
      ...input.admin,
    },
  };
}

// ============================================
// REGISTRO DE PANELES
// ============================================

export const BUSINESS_PANEL_CONFIGS: Record<string, BusinessPanelConfig> = {
  landing: createBusinessPanelConfig({
    id: 'landing',
    giro: 'landing',
    name: 'Panel Landing',
    description: 'Logo, nombre, lema, pagos y editor de página web.',
    basePath: '/landing-panel',
    plan: {
      name: 'Presencia Web (Landing)',
      description: 'Solo presencia en internet, sin herramientas avanzadas ni panel de clientes.',
      includes: [
        'Página web tipo landing page',
        'Logo, nombre y lema personalizados',
        'Dominio Work2Job o dominio personalizado',
        'Editor visual con plantillas',
        'Página de pagos y facturación',
      ],
    },
    payments: {
      enabled: true,
      provider: 'manual',
      currency: 'MXN',
      methods: ['card', 'transfer'],
    },
    domain: { enabled: true, requiresActivePlan: true },
    admin: {
      icon: Globe,
      audience: 'Negocios que solo necesitan presencia web',
      moduleId: 'landing-page',
      defaultStatus: 'active',
    },
  }),
};

export const DEFAULT_BUSINESS_PANEL_ID = 'landing';

export function normalizeBusinessPanelId(panelId?: string | null): string {
  const id = (panelId ?? '').trim().toLowerCase();
  return id || DEFAULT_BUSINESS_PANEL_ID;
}

export function getBusinessPanelConfig(panelId?: string | null): BusinessPanelConfig {
  const id = normalizeBusinessPanelId(panelId);
  return BUSINESS_PANEL_CONFIGS[id] ?? BUSINESS_PANEL_CONFIGS[DEFAULT_BUSINESS_PANEL_ID];
}

/**
 * Devuelve una configuración para un panel que aún no está registrado,
 * heredando la plantilla base. Útil para previsualizar giros nuevos.
 */
export function getOrCreateBusinessPanelConfig(input: {
  id: string;
  giro?: string;
  name: string;
  description?: string;
}): BusinessPanelConfig {
  const existing = BUSINESS_PANEL_CONFIGS[input.id];
  if (existing) return existing;

  return createBusinessPanelConfig({
    id: input.id,
    giro: input.giro ?? input.id,
    name: input.name,
    description: input.description ?? '',
  });
}
