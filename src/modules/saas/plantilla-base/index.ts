/**
 * Work2Job - Plantilla Base Module
 * Módulo base que todos los SaaS por giro deben extender
 * Aislamiento modular: cada giro tiene su propia implementación
 */

import type { SaasModule, ModuleConfig, ModulePermission, GiroType } from '@/types';

// ============================================
// BASE MODULE CONFIGURATION
// ============================================

export const baseModuleConfig: ModuleConfig = {
  settingsSchema: {
    type: 'object',
    properties: {
      enabled: { type: 'boolean', default: true },
      customBranding: { type: 'boolean', default: false },
      notifications: {
        type: 'object',
        properties: {
          email: { type: 'boolean', default: true },
          push: { type: 'boolean', default: true },
          whatsapp: { type: 'boolean', default: false },
        },
      },
      integrations: {
        type: 'object',
        properties: {
          payments: { type: 'boolean', default: false },
          calendar: { type: 'boolean', default: false },
          email: { type: 'boolean', default: false },
        },
      },
    },
  },
  defaultSettings: {
    enabled: true,
    customBranding: false,
    notifications: { email: true, push: true, whatsapp: false },
    integrations: { payments: false, calendar: false, email: false },
  },
  featureFlags: {
    analytics: true,
    multiLanguage: false,
    apiAccess: false,
    webhooks: false,
  },
  limits: {
    maxUsers: 100,
    maxStorage: 1024 * 1024 * 100, // 100MB
    maxApiCalls: 10000, // per month
  },
};

// ============================================
// BASE PERMISSIONS
// ============================================

export const basePermissions: ModulePermission[] = [
  {
    id: 'module:read',
    name: 'Ver módulo',
    description: 'Acceso de lectura al panel del módulo',
    roles: ['super_admin', 'business_owner', 'business_staff'],
    resource: 'module',
    actions: ['read'],
  },
  {
    id: 'module:configure',
    name: 'Configurar módulo',
    description: 'Modificar configuración del módulo',
    roles: ['super_admin', 'business_owner'],
    resource: 'module',
    actions: ['update'],
  },
  {
    id: 'module:manage_data',
    name: 'Gestionar datos',
    description: 'CRUD completo en datos del módulo',
    roles: ['super_admin', 'business_owner', 'business_staff'],
    resource: 'module_data',
    actions: ['create', 'read', 'update', 'delete'],
  },
  {
    id: 'module:export',
    name: 'Exportar datos',
    description: 'Exportar reportes y datos',
    roles: ['super_admin', 'business_owner'],
    resource: 'module',
    actions: ['export'],
  },
];

// ============================================
// BASE MODULE CLASS
// ============================================

export abstract class BaseSaasModule {
  protected config: ModuleConfig;
  protected permissions: ModulePermission[];
  protected tenantId: string;

  constructor(tenantId: string, config?: Partial<ModuleConfig>) {
    this.tenantId = tenantId;
    this.config = { ...baseModuleConfig, ...config };
    this.permissions = basePermissions;
  }

  // ============================================
  // ABSTRACT METHODS (must implement per giro)
  // ============================================

  abstract getId(): string;
  abstract getName(): string;
  abstract getVersion(): string;
  abstract getDescription(): string;
  abstract getGiro(): GiroType;
  abstract getRoutes(): Array<{ path: string; component: string; title: string; icon: string; permissions: string[] }>;
  abstract getComponents(): Array<{ name: string; path: string; exports: string[]; description: string }>;
  abstract getHooks(): Array<{ name: string; path: string; description: string; dependencies: string[] }>;
  abstract getServices(): Array<{ name: string; path: string; methods: Array<{ name: string; params: Record<string, unknown>; returnType: string; description: string }>; dependencies: string[] }>;
  abstract getTypes(): Array<{ name: string; definition: string; description: string }>;
  abstract getDataSchema(): Array<{ collection: string; fields: Array<{ name: string; type: string; required: boolean }> }>;

  // ============================================
  // COMMON METHODS
  // ============================================

  getConfig(): ModuleConfig {
    return this.config;
  }

  getPermissions(): ModulePermission[] {
    return this.permissions;
  }

  getTenantId(): string {
    return this.tenantId;
  }

  async initialize(): Promise<void> {
    // Override in subclass for initialization logic
    console.log(`[${this.getId()}] Initializing for tenant ${this.tenantId}`);
  }

  async cleanup(): Promise<void> {
    // Override in subclass for cleanup logic
    console.log(`[${this.getId()}] Cleaning up for tenant ${this.tenantId}`);
  }

  // ============================================
  // SETTINGS MANAGEMENT
  // ============================================

  async getSettings(): Promise<Record<string, unknown>> {
    // Implementation would fetch from Firestore
    return this.config.defaultSettings;
  }

  async updateSettings(settings: Record<string, unknown>): Promise<void> {
    // Implementation would save to Firestore
    console.log(`[${this.getId()}] Settings updated:`, settings);
  }

  // ============================================
  // FEATURE FLAGS
  // ============================================

  isFeatureEnabled(feature: string): boolean {
    return this.config.featureFlags[feature] ?? false;
  }

  async setFeatureFlag(feature: string, enabled: boolean): Promise<void> {
    this.config.featureFlags[feature] = enabled;
    await this.updateSettings({ featureFlags: this.config.featureFlags });
  }

  // ============================================
  // LIMITS
  // ============================================

  getLimit(limit: string): number {
    return this.config.limits[limit] ?? 0;
  }

  async checkLimit(limit: string, current: number): Promise<boolean> {
    const max = this.getLimit(limit);
    return max === 0 || current < max;
  }
}

// ============================================
// MODULE REGISTRY
// ============================================

export interface ModuleFactory {
  create(tenantId: string, config?: Partial<ModuleConfig>): BaseSaasModule;
}

const moduleRegistry = new Map<string, ModuleFactory>();

export function registerModule(giro: GiroType, factory: ModuleFactory) {
  moduleRegistry.set(giro, factory);
}

export function getModuleFactory(giro: GiroType): ModuleFactory | undefined {
  return moduleRegistry.get(giro);
}

export function createModule(giro: GiroType, tenantId: string, config?: Partial<ModuleConfig>): BaseSaasModule | null {
  const factory = moduleRegistry.get(giro);
  if (!factory) {
    console.warn(`No module factory registered for giro: ${giro}`);
    return null;
  }
  return factory.create(tenantId, config);
}

export function getRegisteredGiross(): GiroType[] {
  return Array.from(moduleRegistry.keys()) as GiroType[];
}

// ============================================
// BASE SAAS MODULE DEFINITION (for registry)
// ============================================

export function createBaseModuleDefinition(overrides: Partial<SaasModule> = {}): SaasModule {
  return {
    id: 'base',
    giro: 'plantilla_base',
    name: 'Módulo Base',
    version: '1.0.0',
    description: 'Módulo base con funcionalidades comunes',
    entryPoint: '/dashboard',
    routes: [],
    components: [],
    hooks: [],
    services: [],
    types: [],
    config: baseModuleConfig,
    dependencies: [],
    permissions: basePermissions,
    ...overrides,
  };
}

export default BaseSaasModule;