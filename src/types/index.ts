/**
 * Work2Job - Type Definitions
 * Multi-tenant SaaS Platform Types
 * Lema: "Trabajando juntos"
 */

// ============================================
// CORE SYSTEM TYPES
// ============================================

export type UserRole = 'super_admin' | 'business_owner' | 'business_staff' | 'customer';
export type TenantStatus = 'active' | 'suspended' | 'pending_setup' | 'archived';
export type SiteStatus = 'draft' | 'published' | 'archived' | 'pending_delivery' | 'delivered';
export type SubscriptionPlan = 'starter' | 'professional' | 'enterprise' | 'custom';
export type BillingCycle = 'monthly' | 'yearly';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';

export interface Timestamp {
  toDate(): Date;
  seconds: number;
  nanoseconds: number;
}

// ============================================
// TENANT / BUSINESS TYPES
// ============================================

export interface Tenant {
  id: string;                    // tenantId = businessId
  ownerId: string;               // Firebase Auth UID del owner
  name: string;                  // Nombre del negocio
  slug: string;                  // URL-friendly unique identifier
  giro: GiroType;                // Tipo de negocio (restaurante, gimnasio, etc.)
  plan: SubscriptionPlan;
  billingCycle: BillingCycle;
  status: TenantStatus;
  branding: TenantBranding;
  settings: TenantSettings;
  metadata: TenantMetadata;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deliveredAt?: Timestamp;       // Cuando se entregó al cliente
  deliveredBy?: string;          // SuperAdmin UID que entregó
}

export interface TenantBranding {
  logo?: string;                 // URL en Storage
  favicon?: string;
  primaryColor: string;          // Default: navy-950
  secondaryColor: string;
  fontFamily: string;
  customCss?: string;
}

export interface TenantSettings {
  timezone: string;              // Default: 'America/Mexico_City'
  locale: string;                // Default: 'es-MX'
  currency: string;              // Default: 'MXN'
  dateFormat: string;
  timeFormat: '12h' | '24h';
  features: Record<string, boolean>; // Feature flags por módulo
  integrations: TenantIntegrations;
  notifications: NotificationSettings;
}

export interface TenantIntegrations {
  whatsapp?: { enabled: boolean; phoneNumber?: string; apiKey?: string };
  email?: { enabled: boolean; provider?: 'sendgrid' | 'mailgun' | 'firebase'; apiKey?: string };
  payments?: { enabled: boolean; provider?: 'stripe' | 'mercadopago' | 'culqi'; publicKey?: string };
  calendar?: { enabled: boolean; provider?: 'google' | 'outlook'; credentials?: string };
}

export interface NotificationSettings {
  email: { enabled: boolean; templates: Record<string, string> };
  sms: { enabled: boolean; provider?: string };
  push: { enabled: boolean };
  whatsapp: { enabled: boolean; templates: Record<string, string> };
}

export interface TenantMetadata {
  tagline?: string;              // Lema / frase corta del negocio
  websiteUrl?: string;           // URL del sitio publicado
  customDomain?: string;
  analyticsId?: string;
  searchConsoleId?: string;
  socialLinks: SocialLinks;
  seo: SEOSettings;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  twitter?: string;
  linkedin?: string;
  youtube?: string;
  tiktok?: string;
  whatsapp?: string;
}

export interface SEOSettings {
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
  structuredData?: Record<string, unknown>;
}

// ============================================
// GIRO / NICHO TYPES
// ============================================

export type GiroType =
  | 'restaurante'
  | 'gimnasio'
  | 'clinica'
  | 'salon_belleza'
  | 'spa'
  | 'hotel'
  | 'agencia_viajes'
  | 'inmobiliaria'
  | 'automotriz'
  | 'educacion'
  | 'ecommerce'
  | 'servicios_profesionales'
  | 'constructora'
  | 'logistica'
  | 'plantilla_base'; // Para plantillas genéricas

export interface GiroDefinition {
  id: GiroType;
  name: string;
  description: string;
  icon: string;
  color: string;
  features: GiroFeature[];
  defaultTemplate: string;
  modules: string[];           // Módulos SaaS incluidos
  panels: PanelDefinition[];
  dataSchema: DataSchemaDefinition;
  workflows: WorkflowDefinition[];
}

export interface GiroFeature {
  id: string;
  name: string;
  description: string;
  required: boolean;
  premium: boolean;
}

export interface PanelDefinition {
  id: string;
  name: string;
  route: string;
  icon: string;
  description: string;
  permissions: string[];
  components: string[];
}

export interface DataSchemaDefinition {
  collections: CollectionSchema[];
  relationships: RelationshipSchema[];
}

export interface CollectionSchema {
  name: string;
  fields: FieldSchema[];
  indexes: IndexSchema[];
  securityRules: string;
}

export interface FieldSchema {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'timestamp' | 'geo' | 'reference' | 'array' | 'map';
  required: boolean;
  unique?: boolean;
  defaultValue?: unknown;
  validation?: string;         // Zod schema string
  description?: string;
}

export interface IndexSchema {
  fields: { field: string; order: 'asc' | 'desc' }[];
  queryScope: 'collection' | 'collectionGroup';
}

export interface RelationshipSchema {
  from: { collection: string; field: string };
  to: { collection: string; field: string };
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  trigger: WorkflowTrigger;
  steps: WorkflowStep[];
}

export interface WorkflowTrigger {
  type: 'on_create' | 'on_update' | 'on_delete' | 'scheduled' | 'manual';
  collection?: string;
  condition?: string;
  schedule?: string;           // Cron expression
}

export interface WorkflowStep {
  id: string;
  type: 'function' | 'notification' | 'webhook' | 'delay' | 'condition';
  config: Record<string, unknown>;
  onSuccess?: string;
  onError?: string;
}

// ============================================
// SITE / WEBSITE BUILDER TYPES
// ============================================

export interface Site {
  id: string;                    // siteId
  tenantId: string;
  templateId: string;
  name: string;
  status: SiteStatus;
  pages: Page[];
  globalStyles: GlobalStyles;
  seo: SEOSettings;
  analytics: AnalyticsConfig;
  publishing: PublishingConfig;
  version: number;
  publishedVersion?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  publishedAt?: Timestamp;
  createdBy: string;
}

export interface Page {
  id: string;
  siteId: string;
  name: string;
  slug: string;                  // URL path
  title: string;
  description: string;
  blocks: Block[];
  seo: PageSEO;
  isHome: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Block {
  id: string;
  type: BlockType;
  name: string;
  props: Record<string, unknown>;
  style: BlockStyle;
  conditions?: DisplayCondition[];
  animations?: AnimationConfig;
  children?: Block[];            // Para contenedores
  sortOrder: number;
}

export type BlockType =
  | 'hero'
  | 'features'
  | 'services'
  | 'testimonials'
  | 'pricing'
  | 'team'
  | 'gallery'
  | 'contact_form'
  | 'booking_widget'
  | 'menu_catalog'
  | 'product_grid'
  | 'blog_posts'
  | 'faq'
  | 'cta'
  | 'footer'
  | 'header'
  | 'rich_text'
  | 'image'
  | 'video'
  | 'map'
  | 'social_feed'
  | 'custom_html'
  | 'container'
  | 'grid'
  | 'tabs'
  | 'accordion';

export interface BlockStyle {
  background?: BackgroundStyle;
  spacing: SpacingStyle;
  typography: TypographyStyle;
  border?: BorderStyle;
  effects?: EffectsStyle;
  responsive?: ResponsiveStyle;
}

export interface BackgroundStyle {
  type: 'color' | 'gradient' | 'image' | 'video';
  value: string;
  overlay?: { color: string; opacity: number };
}

export interface SpacingStyle {
  padding: { top: string; right: string; bottom: string; left: string };
  margin: { top: string; right: string; bottom: string; left: string };
  gap?: string;
}

export interface TypographyStyle {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  color?: string;
}

export interface BorderStyle {
  width: string;
  style: 'solid' | 'dashed' | 'dotted' | 'none';
  color: string;
  radius: string;
}

export interface EffectsStyle {
  shadow?: string;
  transform?: string;
  transition?: string;
  filter?: string;
}

export interface ResponsiveStyle {
  mobile?: Partial<BlockStyle>;
  tablet?: Partial<BlockStyle>;
  desktop?: Partial<BlockStyle>;
}

export interface DisplayCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'exists' | 'gt' | 'lt';
  value: unknown;
  logic?: 'and' | 'or';
}

export interface AnimationConfig {
  trigger: 'load' | 'scroll' | 'hover' | 'click';
  type: 'fade' | 'slide' | 'scale' | 'rotate' | 'custom';
  duration: number;
  delay: number;
  easing: string;
  once: boolean;
}

export interface GlobalStyles {
  colors: ColorPalette;
  typography: TypographyScale;
  spacing: SpacingScale;
  borderRadius: BorderRadiusScale;
  shadows: ShadowScale;
  breakpoints: BreakpointScale;
}

export interface ColorPalette {
  primary: ColorScale;
  secondary: ColorScale;
  accent: ColorScale;
  neutral: ColorScale;
  success: ColorScale;
  warning: ColorScale;
  danger: ColorScale;
}

export interface ColorScale {
  50: string; 100: string; 200: string; 300: string;
  400: string; 500: string; 600: string; 700: string;
  800: string; 900: string; 950: string;
}

export interface TypographyScale {
  fontFamilies: { sans: string; heading: string; mono: string };
  fontSizes: Record<string, string>;
  fontWeights: Record<string, number>;
  lineHeights: Record<string, string>;
}

export interface SpacingScale {
  space: Record<string, string>;
}

export interface BorderRadiusScale {
  radii: Record<string, string>;
}

export interface ShadowScale {
  shadows: Record<string, string>;
}

export interface BreakpointScale {
  sm: string; md: string; lg: string; xl: string; '2xl': string;
}

export interface PageSEO {
  title: string;
  description: string;
  keywords: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: string;
  canonicalUrl?: string;
  robots?: string;
  structuredData?: Record<string, unknown>;
}

export interface AnalyticsConfig {
  googleAnalytics?: string;
  googleTagManager?: string;
  facebookPixel?: string;
  customScripts?: string[];
}

export interface PublishingConfig {
  customDomain?: string;
  sslEnabled: boolean;
  cdnEnabled: boolean;
  cacheControl: string;
  previewUrl?: string;
  productionUrl?: string;
}

// ============================================
// TEMPLATE TYPES
// ============================================

export interface Template {
  id: string;
  giro: GiroType;
  name: string;
  description: string;
  thumbnail: string;
  previewImages: string[];
  version: string;
  category: 'official' | 'community' | 'premium';
  tags: string[];
  blocks: TemplateBlock[];
  globalStyles: GlobalStyles;
  requiredModules: string[];
  compatibleModules: string[];
  metadata: TemplateMetadata;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  createdBy: string;
  isActive: boolean;
}

export interface TemplateBlock {
  id: string;
  type: BlockType;
  name: string;
  defaultProps: Record<string, unknown>;
  defaultStyle: BlockStyle;
  editable: boolean;
  required: boolean;
  category: string;
  description: string;
  previewImage?: string;
}

export interface TemplateMetadata {
  difficulty: 'facil' | 'medio' | 'avanzado';
  estimatedSetupTime: string;    // ej: "30 min"
  features: string[];
  integrations: string[];
  demoUrl?: string;
  documentationUrl?: string;
}

// ============================================
// USER / AUTH TYPES
// ============================================

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  role: UserRole;
  tenantId?: string;             // Para business_owner, business_staff, customer
  permissions: Permission[];
  preferences: UserPreferences;
  lastLoginAt: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  isActive: boolean;
  emailVerified: boolean;
}

export interface Permission {
  resource: string;
  actions: ('create' | 'read' | 'update' | 'delete' | 'manage')[];
  conditions?: Record<string, unknown>;
}

export interface UserPreferences {
  language: string;
  timezone: string;
  theme: 'light';                // Solo light mode
  notifications: {
    email: boolean;
    push: boolean;
    inApp: boolean;
  };
  dashboard: {
    defaultView: string;
    compactMode: boolean;
  };
}

// ============================================
// SUPER ADMIN TYPES
// ============================================

export interface SuperAdminMetrics {
  totalTenants: number;
  activeTenants: number;
  totalSites: number;
  publishedSites: number;
  revenue: RevenueMetrics;
  usage: UsageMetrics;
  giroDistribution: Record<GiroType, number>;
  planDistribution: Record<SubscriptionPlan, number>;
  recentActivity: ActivityEvent[];
}

export interface RevenueMetrics {
  mrr: number;
  arr: number;
  churnRate: number;
  growthRate: number;
  byPlan: Record<SubscriptionPlan, number>;
  byGiro: Record<GiroType, number>;
}

export interface UsageMetrics {
  apiCalls: number;
  storageUsed: number;
  bandwidthUsed: number;
  activeUsers: number;
  avgSessionDuration: number;
}

export interface ActivityEvent {
  id: string;
  type: 'tenant_created' | 'site_published' | 'site_delivered' | 'plan_changed' | 'user_invited';
  tenantId?: string;
  userId: string;
  description: string;
  metadata: Record<string, unknown>;
  createdAt: Timestamp;
}

export interface SiteDelivery {
  id: string;
  siteId: string;
  templateId: string;
  fromTenantId: string;          // Super admin / agencia
  toTenantId: string;            // Cliente final
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'rolled_back';
  transferConfig: TransferConfig;
  progress: DeliveryProgress;
  createdAt: Timestamp;
  startedAt?: Timestamp;
  completedAt?: Timestamp;
  createdBy: string;
}

export interface TransferConfig {
  cloneData: boolean;
  cloneUsers: boolean;
  cloneSettings: boolean;
  assignNewDomain: boolean;
  newDomain?: string;
  preserveIds: string[];         // IDs que se mantienen
  transformData?: Record<string, string>; // Transformaciones de datos
}

export interface DeliveryProgress {
  step: string;
  totalSteps: number;
  currentStep: number;
  details: Record<string, unknown>;
  errors: DeliveryError[];
}

export interface DeliveryError {
  step: string;
  message: string;
  recoverable: boolean;
  timestamp: Timestamp;
}

// ============================================
// MODULE / SAAS TYPES
// ============================================

export interface SaasModule {
  id: string;
  giro: GiroType;
  name: string;
  version: string;
  description: string;
  entryPoint: string;            // Ruta del panel principal
  routes: ModuleRoute[];
  components: ModuleComponent[];
  hooks: ModuleHook[];
  services: ModuleService[];
  types: ModuleType[];
  config: ModuleConfig;
  dependencies: string[];        // Otros módulos requeridos
  permissions: ModulePermission[];
}

export interface ModuleRoute {
  path: string;
  component: string;
  title: string;
  icon: string;
  permissions: string[];
  layout: 'default' | 'minimal' | 'fullscreen';
}

export interface ModuleComponent {
  name: string;
  path: string;
  exports: string[];
  description: string;
}

export interface ModuleHook {
  name: string;
  path: string;
  description: string;
  dependencies: string[];
}

export interface ModuleService {
  name: string;
  path: string;
  methods: ServiceMethod[];
  dependencies: string[];
}

export interface ServiceMethod {
  name: string;
  params: Record<string, unknown>;
  returnType: string;
  description: string;
}

export interface ModuleType {
  name: string;
  definition: string;            // TypeScript interface as string
  description: string;
}

export interface ModuleConfig {
  settingsSchema: Record<string, unknown>; // Zod schema
  defaultSettings: Record<string, unknown>;
  featureFlags: Record<string, boolean>;
  limits: Record<string, number>;
}

export interface ModulePermission {
  id: string;
  name: string;
  description: string;
  roles: UserRole[];
  resource: string;
  actions: string[];
}

// ============================================
// CUSTOMER PORTAL TYPES
// ============================================

export interface CustomerPortal {
  tenantId: string;
  customerId: string;            // Firebase Auth UID
  profile: CustomerProfile;
  orders: CustomerOrder[];
  bookings: CustomerBooking[];
  subscriptions: CustomerSubscription[];
  favorites: string[];           // IDs de productos/servicios
  loyaltyPoints: number;
  referralCode: string;
  referredBy?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CustomerProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: Timestamp;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  addresses: CustomerAddress[];
  preferences: CustomerPreferences;
  notes?: string;
  tags: string[];
}

export interface CustomerAddress {
  id: string;
  label: string;
  street: string;
  number: string;
  interior?: string;
  neighborhood: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  coordinates?: { lat: number; lng: number };
  isDefault: boolean;
  instructions?: string;
}

export interface CustomerPreferences {
  language: string;
  currency: string;
  notifications: {
    email: boolean;
    sms: boolean;
    push: boolean;
    whatsapp: boolean;
  };
  marketing: boolean;
  dietaryRestrictions?: string[];
  accessibility: {
    highContrast: boolean;
    largeText: boolean;
    reducedMotion: boolean;
  };
}

export interface CustomerOrder {
  id: string;
  tenantId: string;
  customerId: string;
  status: OrderStatus;
  items: OrderItem[];
  totals: OrderTotals;
  shipping?: ShippingInfo;
  billing: BillingInfo;
  payment: PaymentInfo;
  timeline: OrderTimelineEvent[];
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  metadata: Record<string, unknown>;
}

export interface OrderTotals {
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
}

export interface ShippingInfo {
  address: CustomerAddress;
  method: string;
  cost: number;
  estimatedDelivery?: Timestamp;
  trackingNumber?: string;
  carrier?: string;
}

export interface BillingInfo {
  name: string;
  email: string;
  phone?: string;
  address: CustomerAddress;
  taxId?: string;
  companyName?: string;
}

export interface PaymentInfo {
  method: 'card' | 'cash' | 'transfer' | 'wallet' | 'mercadopago' | 'stripe';
  status: PaymentStatus;
  transactionId?: string;
  paidAt?: Timestamp;
  refundedAt?: Timestamp;
  metadata: Record<string, unknown>;
}

export interface OrderTimelineEvent {
  id: string;
  status: OrderStatus;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Timestamp;
  createdBy: string;
}

export interface CustomerBooking {
  id: string;
  tenantId: string;
  customerId: string;
  serviceId: string;
  staffId?: string;
  status: BookingStatus;
  startTime: Timestamp;
  endTime: Timestamp;
  timezone: string;
  location?: string;
  notes?: string;
  reminders: BookingReminder[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'rescheduled';

export interface BookingReminder {
  id: string;
  type: 'email' | 'sms' | 'push' | 'whatsapp';
  sendAt: Timestamp;
  sent: boolean;
  template: string;
}

export interface CustomerSubscription {
  id: string;
  tenantId: string;
  customerId: string;
  planId: string;
  status: 'active' | 'paused' | 'cancelled' | 'expired' | 'past_due';
  currentPeriodStart: Timestamp;
  currentPeriodEnd: Timestamp;
  cancelAtPeriodEnd: boolean;
  paymentMethod?: PaymentInfo;
  metadata: Record<string, unknown>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ============================================
// FIRESTORE COLLECTION PATHS
// ============================================

export const COLLECTIONS = {
  // Core
  tenants: 'tenants',
  users: 'users',
  profiles: 'profiles',
  roles: 'roles',
  permissions: 'permissions',

  // Sites & Templates
  sites: 'sites',
  templates: 'templates',
  blocks: 'blocks',
  pages: 'pages',

  // Modules (per tenant)
  // tenants/{tenantId}/modules/{moduleId}/...

  // Business Data (per tenant)
  // tenants/{tenantId}/products
  // tenants/{tenantId}/services
  // tenants/{tenantId}/bookings
  // tenants/{tenantId}/orders
  // tenants/{tenantId}/customers
  // tenants/{tenantId}/staff
  // tenants/{tenantId}/inventory
  // tenants/{tenantId}/pos
  // tenants/{tenantId}/loyalty

  // Customer Portal (per tenant)
  // tenants/{tenantId}/customerPortals/{customerId}/...

  // Super Admin
  deliveries: 'deliveries',
  metrics: 'metrics',
  activityLog: 'activityLog',
  systemSettings: 'systemSettings',
  giroDefinitions: 'giroDefinitions',
  moduleRegistry: 'moduleRegistry',

  // Global
  media: 'media',
  analytics: 'analytics',
  notifications: 'notifications',
  webhooks: 'webhooks',
  auditLogs: 'auditLogs',
} as const;

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];

// ============================================
// UTILITY TYPES
// ============================================

export type WithId<T> = T & { id: string };
export type WithTimestamps<T> = T & { createdAt: Timestamp; updatedAt: Timestamp };
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type FirestoreData<T> = {
  [K in keyof T]: T[K] extends Timestamp ? Timestamp
    : T[K] extends object ? FirestoreData<T[K]>
    : T[K];
};

export interface PaginationParams {
  limit: number;
  offset: number;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface FilterParams {
  field: string;
  operator: '==' | '!=' | '<' | '<=' | '>' | '>=' | 'array-contains' | 'array-contains-any' | 'in' | 'not-in';
  value: unknown;
}

export interface QueryParams extends PaginationParams {
  filters: FilterParams[];
  search?: string;
}

// ============================================
// ERROR TYPES
// ============================================

export class Work2JobError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'Work2JobError';
  }
}

export class AuthenticationError extends Work2JobError {
  constructor(message = 'No autenticado', details?: Record<string, unknown>) {
    super(message, 'AUTH_ERROR', 401, details);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends Work2JobError {
  constructor(message = 'No autorizado', details?: Record<string, unknown>) {
    super(message, 'AUTHZ_ERROR', 403, details);
    this.name = 'AuthorizationError';
  }
}

export class ValidationError extends Work2JobError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Work2JobError {
  constructor(resource: string, details?: Record<string, unknown>) {
    super(`${resource} no encontrado`, 'NOT_FOUND', 404, details);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends Work2JobError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, 'CONFLICT', 409, details);
    this.name = 'ConflictError';
  }
}

// ============================================
// MODULE TYPES EXPORT
// ============================================

export * from './modules';