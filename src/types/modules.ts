/**
 * Work2Job - Module Types
 * Tipos específicos para el sistema de módulos SaaS
 */

import type { GiroType, UserRole } from './index';

// ============================================
// MODULE REGISTRY TYPES
// ============================================

export interface ModuleManifest {
  id: string;
  giro: GiroType;
  name: string;
  version: string;
  description: string;
  author: string;
  license: string;
  homepage?: string;
  repository?: string;
  keywords: string[];
  minPlatformVersion: string;
  maxPlatformVersion?: string;
  entryPoint: string;
  routes: ModuleRouteManifest[];
  components: ModuleComponentManifest[];
  hooks: ModuleHookManifest[];
  services: ModuleServiceManifest[];
  types: ModuleTypeManifest[];
  config: ModuleConfigManifest;
  dependencies: ModuleDependency[];
  permissions: ModulePermissionManifest[];
}

export interface ModuleRouteManifest {
  path: string;
  component: string;
  title: string;
  icon: string;
  permissions: string[];
  layout: 'default' | 'minimal' | 'fullscreen';
  exact?: boolean;
}

export interface ModuleComponentManifest {
  name: string;
  path: string;
  exports: string[];
  description: string;
  isWidget?: boolean;
  widgetConfig?: WidgetConfig;
}

export interface WidgetConfig {
  embeddable: boolean;
  responsive: boolean;
  customizable: boolean;
  defaultProps: Record<string, unknown>;
}

export interface ModuleHookManifest {
  name: string;
  path: string;
  description: string;
  dependencies: string[];
  returns: string; // TypeScript type as string
}

export interface ModuleServiceManifest {
  name: string;
  path: string;
  description: string;
  methods: ModuleMethodManifest[];
  dependencies: string[];
}

export interface ModuleMethodManifest {
  name: string;
  description: string;
  params: Record<string, unknown>; // JSON Schema
  returns: string; // TypeScript type as string
  isAsync: boolean;
  permissions?: string[];
}

export interface ModuleTypeManifest {
  name: string;
  definition: string; // TypeScript interface as string
  description: string;
  isPublic: boolean;
}

export interface ModuleConfigManifest {
  settingsSchema: Record<string, unknown>; // JSON Schema
  defaultSettings: Record<string, unknown>;
  featureFlags: Record<string, boolean>;
  limits: Record<string, number>;
  requiredEnvVars?: string[];
}

export interface ModuleDependency {
  moduleId: string;
  version: string;
  optional: boolean;
  reason: string;
}

export interface ModulePermissionManifest {
  id: string;
  name: string;
  description: string;
  roles: UserRole[];
  resource: string;
  actions: string[];
  conditions?: Record<string, unknown>;
}

// ============================================
// MODULE INSTANCE (Runtime)
// ============================================

export interface ModuleInstance {
  id: string; // moduleId
  moduleId: string; // Referencia al manifest
  tenantId: string;
  version: string;
  status: ModuleStatus;
  config: Record<string, unknown>;
  settings: Record<string, unknown>;
  data: Record<string, unknown>;
  installedAt: Date;
  installedBy: string;
  updatedAt: Date;
  updatedBy: string;
  lastSyncAt?: Date;
  health?: ModuleHealth;
}

export type ModuleStatus =
  | 'installing'
  | 'active'
  | 'inactive'
  | 'error'
  | 'pending_setup'
  | 'updating'
  | 'uninstalling'
  | 'uninstalled';

export interface ModuleHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  lastCheck: Date;
  checks: ModuleHealthCheck[];
  metrics: ModuleMetrics;
}

export interface ModuleHealthCheck {
  name: string;
  status: 'pass' | 'warn' | 'fail';
  message?: string;
  timestamp: Date;
}

export interface ModuleMetrics {
  apiCalls: { count: number; timestamp: Date }[];
  errors: { count: number; timestamp: Date; message: string }[];
  performance: { avgResponseTime: number; p95: number; p99: number };
  storage: { used: number; limit: number };
}

// ============================================
// MODULE LIFECYCLE
// ============================================

export interface ModuleLifecycleHooks {
  onInstall?: (context: ModuleContext) => Promise<void>;
  onActivate?: (context: ModuleContext) => Promise<void>;
  onDeactivate?: (context: ModuleContext) => Promise<void>;
  onUninstall?: (context: ModuleContext) => Promise<void>;
  onUpdate?: (context: ModuleContext, oldVersion: string) => Promise<void>;
  onConfigChange?: (context: ModuleContext, newConfig: Record<string, unknown>) => Promise<void>;
  onSettingsChange?: (context: ModuleContext, newSettings: Record<string, unknown>) => Promise<void>;
  onTenantSwitch?: (context: ModuleContext, oldTenantId: string) => Promise<void>;
}

export interface ModuleContext {
  tenantId: string;
  moduleId: string;
  version: string;
  config: Record<string, unknown>;
  settings: Record<string, unknown>;
  services: Map<string, any>; // Servicios del módulo
  firebase: {
    db: any;
    auth: any;
    storage: any;
    functions: any;
  };
  logger: ModuleLogger;
  eventBus: ModuleEventBus;
}

export interface ModuleLogger {
  info: (message: string, meta?: Record<string, unknown>) => void;
  warn: (message: string, meta?: Record<string, unknown>) => void;
  error: (message: string, error?: Error, meta?: Record<string, unknown>) => void;
  debug: (message: string, meta?: Record<string, unknown>) => void;
}

export interface ModuleEventBus {
  emit: (event: string, data: unknown) => void;
  on: (event: string, handler: (data: unknown) => void) => () => void;
  once: (event: string, handler: (data: unknown) => void) => void;
}

// ============================================
// MODULE API (Para comunicación entre módulos)
// ============================================

export interface ModuleAPI {
  // Lifecycle
  install: (tenantId: string, config?: Record<string, unknown>) => Promise<ModuleInstance>;
  activate: (tenantId: string) => Promise<void>;
  deactivate: (tenantId: string) => Promise<void>;
  uninstall: (tenantId: string) => Promise<void>;
  update: (tenantId: string, version: string) => Promise<ModuleInstance>;

  // Configuration
  getConfig: (tenantId: string) => Promise<Record<string, unknown>>;
  updateConfig: (tenantId: string, config: Record<string, unknown>) => Promise<void>;
  getSettings: (tenantId: string) => Promise<Record<string, unknown>>;
  updateSettings: (tenantId: string, settings: Record<string, unknown>) => Promise<void>;

  // Data
  getData: (tenantId: string, collection: string, query?: any) => Promise<any[]>;
  setData: (tenantId: string, collection: string, data: any) => Promise<string>;
  updateData: (tenantId: string, collection: string, id: string, data: any) => Promise<void>;
  deleteData: (tenantId: string, collection: string, id: string) => Promise<void>;

  // Health
  getHealth: (tenantId: string) => Promise<ModuleHealth>;
  runHealthCheck: (tenantId: string) => Promise<ModuleHealth>;

  // Events
  onEvent: (tenantId: string, event: string, handler: (data: unknown) => void) => () => void;
  emitEvent: (tenantId: string, event: string, data: unknown) => void;
}

// ============================================
// MODULE MARKETPLACE
// ============================================

export interface ModuleMarketplaceEntry {
  manifest: ModuleManifest;
  publisher: ModulePublisher;
  pricing: ModulePricing;
  ratings: ModuleRating[];
  stats: ModuleStats;
  screenshots: string[];
  demoUrl?: string;
  documentationUrl?: string;
  changelog: ModuleChangelogEntry[];
  verified: boolean;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ModulePublisher {
  id: string;
  name: string;
  email: string;
  website?: string;
  verified: boolean;
}

export interface ModulePricing {
  type: 'free' | 'freemium' | 'paid' | 'subscription' | 'per_tenant' | 'per_user';
  price: number;
  currency: string;
  billingCycle?: 'monthly' | 'yearly';
  trialDays?: number;
  features: Record<string, boolean>;
}

export interface ModuleRating {
  userId: string;
  rating: number; // 1-5
  review?: string;
  createdAt: Date;
}

export interface ModuleStats {
  installs: number;
  activeInstalls: number;
  uninstalls: number;
  avgRating: number;
  totalReviews: number;
  lastUpdated: Date;
}

export interface ModuleChangelogEntry {
  version: string;
  date: Date;
  type: 'added' | 'changed' | 'deprecated' | 'removed' | 'fixed' | 'security';
  description: string;
  breaking: boolean;
}

// ============================================
// GIRO-SPECIFIC MODULE INTERFACES
// ============================================

export interface GiroModuleDefinition {
  giro: GiroType;
  name: string;
  description: string;
  icon: string;
  color: string;
  requiredModules: string[];
  optionalModules: string[];
  defaultTemplate: string;
  dataSchema: GiroDataSchema;
  workflows: GiroWorkflow[];
  panels: GiroPanel[];
  widgets: GiroWidget[];
}

export interface GiroDataSchema {
  collections: GiroCollectionSchema[];
  relationships: GiroRelationship[];
}

export interface GiroCollectionSchema {
  name: string;
  displayName: string;
  description: string;
  fields: GiroFieldSchema[];
  indexes: GiroIndexSchema[];
  securityRules: string;
  ui: CollectionUIConfig;
}

export interface GiroFieldSchema {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'timestamp' | 'geo' | 'reference' | 'array' | 'map' | 'file' | 'image';
  label: string;
  description?: string;
  required: boolean;
  unique?: boolean;
  defaultValue?: unknown;
  validation?: string; // Zod schema string
  ui: FieldUIConfig;
}

export interface FieldUIConfig {
  component: 'text' | 'textarea' | 'number' | 'select' | 'multiselect' | 'date' | 'datetime' | 'toggle' | 'file' | 'image' | 'reference' | 'richtext' | 'color' | 'json';
  placeholder?: string;
  options?: { value: string; label: string }[];
  referenceTo?: string; // Collection name
  referenceDisplayField?: string;
  min?: number;
  max?: number;
  step?: number;
  rows?: number;
  cols?: number;
  accept?: string; // For file upload
  maxSize?: number; // Bytes
  helpText?: string;
  conditional?: { field: string; operator: string; value: unknown }[];
}

export interface CollectionUIConfig {
  listView: {
    fields: string[];
    sortable: string[];
    filterable: string[];
    searchable: string[];
    defaultSort: { field: string; direction: 'asc' | 'desc' };
    pageSize: number;
  };
  detailView: {
    sections: DetailSection[];
  };
  createView: {
    sections: DetailSection[];
  };
  editView: {
    sections: DetailSection[];
  };
}

export interface DetailSection {
  title: string;
  fields: string[];
  collapsible: boolean;
  defaultExpanded: boolean;
}

export interface GiroIndexSchema {
  fields: { field: string; order: 'asc' | 'desc' }[];
  queryScope: 'collection' | 'collectionGroup';
}

export interface GiroRelationship {
  from: { collection: string; field: string };
  to: { collection: string; field: string };
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
  cascadeDelete?: boolean;
}

export interface GiroWorkflow {
  id: string;
  name: string;
  description: string;
  trigger: WorkflowTrigger;
  steps: WorkflowStep[];
  enabled: boolean;
}

export interface WorkflowTrigger {
  type: 'on_create' | 'on_update' | 'on_delete' | 'scheduled' | 'manual' | 'webhook';
  collection?: string;
  condition?: string; // Expression
  schedule?: string; // Cron
  webhookPath?: string;
}

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'function' | 'notification' | 'webhook' | 'delay' | 'condition' | 'loop' | 'parallel';
  config: Record<string, unknown>;
  onSuccess?: string; // Next step ID
  onError?: string; // Error handler step ID
  retry?: { maxAttempts: number; delay: number };
  timeout?: number; // Seconds
}

export interface GiroPanel {
  id: string;
  name: string;
  route: string;
  icon: string;
  description: string;
  permissions: string[];
  layout: 'default' | 'minimal' | 'fullscreen' | 'split';
  components: string[];
  order: number;
}

export interface GiroWidget {
  id: string;
  name: string;
  description: string;
  component: string;
  category: 'menu' | 'booking' | 'order' | 'contact' | 'gallery' | 'custom';
  previewImage: string;
  defaultProps: Record<string, unknown>;
  configurableProps: WidgetConfigurableProp[];
  responsive: boolean;
}

export interface WidgetConfigurableProp {
  name: string;
  label: string;
  type: 'string' | 'number' | 'boolean' | 'color' | 'image' | 'select' | 'json';
  required: boolean;
  defaultValue?: unknown;
  options?: { value: string; label: string }[];
  validation?: string;
}
