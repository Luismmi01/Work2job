/**
 * Work2Job - Landing Page SaaS Module
 * Módulo ligero para negocios que solo necesitan presencia web.
 * No incluye panel de clientes ni herramientas operativas avanzadas.
 * Aislamiento modular: no afecta a otros giros.
 */

import type { SaasModule } from '@/types';
import { BaseSaasModule, registerModule, createBaseModuleDefinition } from '../plantilla-base';

// ============================================
// TYPES SPECIFIC TO LANDING PAGE
// ============================================

export interface LandingPageBranding {
  logo?: string;
  name: string;
  tagline: string;
}

// ============================================
// MODULE CLASS
// ============================================

export class LandingPageModule extends BaseSaasModule {
  getId(): string {
    return 'landing-page';
  }

  getName(): string {
    return 'Página Web (Landing)';
  }

  getVersion(): string {
    return '1.0.0';
  }

  getDescription(): string {
    return 'Presencia web con panel de negocio: logo, nombre, lema, suscripción y editor de página.';
  }

  getGiro() {
    return 'plantilla_base' as const;
  }

  getRoutes() {
    return [
      { path: '/landing-panel', component: 'LandingPanelHome', title: 'Inicio', icon: 'home', permissions: ['module:read'] },
      { path: '/landing-panel/negocio', component: 'LandingBrandingForm', title: 'Mi negocio', icon: 'store', permissions: ['module:configure'] },
      { path: '/landing-panel/analitica', component: 'LandingAnalytics', title: 'Analítica', icon: 'bar-chart', permissions: ['module:read'] },
      { path: '/landing-panel/suscripcion', component: 'LandingSubscription', title: 'Suscripción', icon: 'credit-card', permissions: ['module:configure'] },
      { path: '/landing-panel/editor', component: 'LandingEditorPlaceholder', title: 'Editor web', icon: 'layout-template', permissions: ['module:configure'] },
    ];
  }

  getComponents() {
    return [
      { name: 'LandingPanelHome', path: './page', exports: ['default'], description: 'Resumen del negocio y accesos rápidos' },
      { name: 'LandingBrandingForm', path: './negocio/page', exports: ['default'], description: 'Logo, nombre y lema del negocio' },
      { name: 'LandingAnalytics', path: './analitica/page', exports: ['default'], description: 'Visitas de hoy, últimos 7 días y último mes' },
      { name: 'LandingSubscription', path: './suscripcion/page', exports: ['default'], description: 'Plan y pago de suscripción' },
      { name: 'LandingEditorPlaceholder', path: './editor/page', exports: ['default'], description: 'Acceso al editor web (próximamente)' },
    ];
  }

  getHooks() {
    return [];
  }

  getServices() {
    return [];
  }

  getTypes() {
    return [
      { name: 'LandingPageBranding', definition: 'interface LandingPageBranding { logo?: string; name: string; tagline: string }', description: 'Datos básicos de la landing' },
    ];
  }

  getDataSchema() {
    return [
      {
        collection: 'tenants',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'branding.logo', type: 'string', required: false },
          { name: 'metadata.tagline', type: 'string', required: false },
        ],
      },
    ];
  }
}

// ============================================
// REGISTER MODULE
// ============================================

registerModule('plantilla_base', {
  create: (tenantId: string, config?: Partial<any>) => new LandingPageModule(tenantId, config),
});

// ============================================
// MODULE DEFINITION FOR REGISTRY
// ============================================

export const landingPageModuleDefinition: SaasModule = createBaseModuleDefinition({
  id: 'landing-page',
  giro: 'plantilla_base',
  name: 'Página Web (Landing)',
  version: '1.0.0',
  description: 'Solo presencia web: logo, nombre, lema, suscripción y editor de landing page. Sin panel de clientes.',
  entryPoint: '/landing-panel',
  routes: [
    { path: '/landing-panel', component: 'LandingPanelHome', title: 'Inicio', icon: 'home', permissions: ['module:read'], layout: 'default' },
    { path: '/landing-panel/negocio', component: 'LandingBrandingForm', title: 'Mi negocio', icon: 'store', permissions: ['module:configure'], layout: 'default' },
    { path: '/landing-panel/analitica', component: 'LandingAnalytics', title: 'Analítica', icon: 'bar-chart', permissions: ['module:read'], layout: 'default' },
    { path: '/landing-panel/suscripcion', component: 'LandingSubscription', title: 'Suscripción', icon: 'credit-card', permissions: ['module:configure'], layout: 'default' },
    { path: '/landing-panel/editor', component: 'LandingEditorPlaceholder', title: 'Editor web', icon: 'layout-template', permissions: ['module:configure'], layout: 'default' },
  ],
  components: [],
  hooks: [],
  services: [],
  types: [],
  config: {
    settingsSchema: {
      type: 'object',
      properties: {
        enabled: { type: 'boolean', default: true },
        showPoweredBy: { type: 'boolean', default: true },
        contactForm: { type: 'boolean', default: true },
        whatsappButton: { type: 'boolean', default: false },
      },
    },
    defaultSettings: {
      enabled: true,
      showPoweredBy: true,
      contactForm: true,
      whatsappButton: false,
    },
    featureFlags: {
      analytics: true,
      multiLanguage: false,
      apiAccess: false,
      webhooks: false,
      customersPanel: false,
      websiteEditor: false, // Se habilitará al construir el editor
    },
    limits: {
      maxUsers: 3,
      maxStorage: 1024 * 1024 * 20, // 20MB
      maxApiCalls: 0,
    },
  },
  dependencies: [],
  permissions: [
    { id: 'module:read', name: 'Ver panel', description: 'Acceso de lectura al panel de la landing', roles: ['super_admin', 'business_owner'], resource: 'module', actions: ['read'] },
    { id: 'module:configure', name: 'Configurar landing', description: 'Editar logo, nombre, lema y suscripción', roles: ['super_admin', 'business_owner'], resource: 'module', actions: ['update'] },
  ],
});

export default LandingPageModule;
