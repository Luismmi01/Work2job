/**
 * Work2Job - Firestore Collections Schema
 * Definición completa de colecciones, índices y relaciones
 */

import type {
  Tenant,
  Site,
  Template,
  UserProfile,
  GiroType,
  GiroDefinition,
  SaasModule,
  SiteDelivery,
  CustomerPortal,
  SuperAdminMetrics,
  ActivityEvent,
  COLLECTIONS,
} from '@/types';

// ============================================
// ROOT COLLECTIONS
// ============================================

/**
 * Colección raíz: tenants
 * Un documento por negocio/cliente
 */
export interface TenantDoc extends Tenant {
  // Subcolecciones:
  // - sites (SiteDoc[])
  // - users (UserProfileDoc[]) - usuarios del tenant
  // - modules (ModuleInstanceDoc[]) - módulos SaaS instalados
  // - customers (CustomerPortalDoc[]) - portal de clientes
  // - data/* (datos específicos del giro)
}

/**
 * Colección raíz: users
 * Perfiles de usuario globales (Firebase Auth UID como ID)
 */
export interface UserProfileDoc extends UserProfile {
  // Subcolecciones:
  // - tenants (TenantRef[]) - tenants a los que pertenece
  // - activity (ActivityEvent[]) - historial personal
}

/**
 * Colección raíz: sites
 * Sitios web (pueden consultarse globalmente por SuperAdmin)
 */
export interface SiteDoc extends Site {
  // Subcolecciones:
  // - versions (SiteVersionDoc[]) - historial de versiones
  // - analytics (AnalyticsDoc[]) - métricas del sitio
  // - forms (FormSubmissionDoc[]) - envíos de formularios
}

/**
 * Colección raíz: templates
 * Plantillas oficiales y de la comunidad
 */
export interface TemplateDoc extends Template {
  // Subcolecciones:
  // - versions (TemplateVersionDoc[])
  // - reviews (TemplateReviewDoc[])
  // - installations (TemplateInstallDoc[]) - quién la usa
}

/**
 * Colección raíz: giroDefinitions
 * Definiciones de giros/nichos de negocio
 */
export interface GiroDefinitionDoc extends GiroDefinition {}

/**
 * Colección raíz: moduleRegistry
 * Registro de módulos SaaS disponibles
 */
export interface ModuleRegistryDoc extends SaasModule {}

/**
 * Colección raíz: deliveries
 * Procesos de entrega de sitios del SuperAdmin a clientes
 */
export interface DeliveryDoc extends SiteDelivery {}

/**
 * Colección raíz: activityLog
 * Log de actividad global del sistema
 */
export interface ActivityLogDoc extends ActivityEvent {}

/**
 * Colección raíz: systemSettings
 * Configuración global del sistema (singleton)
 */
export interface SystemSettingsDoc {
  id: 'global';
  maintenanceMode: boolean;
  allowedSignUp: boolean;
  defaultPlan: 'starter' | 'professional' | 'enterprise';
  maxTenantsPerUser: number;
  maxSitesPerTenant: number;
  storageQuotaPerTenant: number; // bytes
  apiRateLimit: { requests: number; windowMs: number };
  emailTemplates: Record<string, string>;
  supportedGiros: GiroType[];
  featuredTemplates: string[]; // template IDs
  updatedAt: Date;
  updatedBy: string;
}

/**
 * Colección raíz: media
 * Archivos subidos globalmente (logos, imágenes de plantillas, etc.)
 */
export interface MediaDoc {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  path: string; // Storage path
  url: string; // Public URL
  tenantId?: string;
  uploadedBy: string;
  tags: string[];
  metadata: Record<string, unknown>;
  createdAt: Date;
}

/**
 * Colección raíz: analytics
 * Eventos de analytics agregados
 */
export interface AnalyticsDoc {
  id: string;
  event: string;
  tenantId?: string;
  siteId?: string;
  userId?: string;
  properties: Record<string, unknown>;
  timestamp: Date;
}

/**
 * Colección raíz: notifications
 * Notificaciones del sistema
 */
export interface NotificationDoc {
  id: string;
  type: 'system' | 'tenant' | 'user' | 'billing' | 'security';
  title: string;
  message: string;
  recipients: string[]; // user IDs or 'all' | 'super_admins' | 'tenant:{tenantId}'
  readBy: string[];
  data: Record<string, unknown>;
  priority: 'low' | 'normal' | 'high' | 'critical';
  expiresAt?: Date;
  createdAt: Date;
}

/**
 * Colección raíz: webhooks
 * Webhooks configurados por tenants
 */
export interface WebhookDoc {
  id: string;
  tenantId: string;
  name: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
  retryCount: number;
  lastTriggeredAt?: Date;
  lastStatus?: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Colección raíz: auditLogs
 * Logs de auditoría para compliance
 */
export interface AuditLogDoc {
  id: string;
  action: string;
  resource: string;
  resourceId: string;
  userId: string;
  tenantId?: string;
  ipAddress?: string;
  userAgent?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  metadata: Record<string, unknown>;
  timestamp: Date;
}

// ============================================
// TENANT SUBCOLLECTIONS
// ============================================

/**
 * tenants/{tenantId}/sites
 */
export interface TenantSiteDoc extends Omit<Site, 'tenantId'> {}

/**
 * tenants/{tenantId}/users
 * Usuarios específicos del tenant (staff, owner)
 */
export interface TenantUserDoc {
  id: string; // user UID
  role: 'owner' | 'admin' | 'manager' | 'staff' | 'viewer';
  permissions: string[];
  status: 'active' | 'invited' | 'suspended' | 'removed';
  invitedBy?: string;
  invitedAt?: Date;
  joinedAt?: Date;
  lastAccessAt?: Date;
}

/**
 * tenants/{tenantId}/modules
 * Instancias de módulos SaaS instalados
 */
export interface ModuleInstanceDoc {
  id: string; // moduleId
  moduleId: string; // Referencia a moduleRegistry
  version: string;
  status: 'active' | 'inactive' | 'error' | 'pending_setup';
  config: Record<string, unknown>;
  settings: Record<string, unknown>;
  data: Record<string, unknown>;
  installedAt: Date;
  installedBy: string;
  updatedAt: Date;
  updatedBy: string;
  lastSyncAt?: Date;
}

/**
 * tenants/{tenantId}/customers
 * Portal de clientes finales
 */
export interface TenantCustomerDoc extends CustomerPortal {}

/**
 * tenants/{tenantId}/staff
 * Personal del negocio
 */
export interface StaffDoc {
  id: string; // user UID
  profile: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatar?: string;
    position: string;
    department?: string;
  };
  role: string;
  permissions: string[];
  schedule: ScheduleDoc;
  metrics: StaffMetricsDoc;
  status: 'active' | 'inactive' | 'on_leave';
  hiredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduleDoc {
  timezone: string;
  workingHours: {
    [day: string]: { start: string; end: string; enabled: boolean }[];
  };
  exceptions: { date: Date; reason: string; hours?: { start: string; end: string } }[];
}

export interface StaffMetricsDoc {
  totalBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  avgRating: number;
  revenue: number;
  thisMonth: {
    bookings: number;
    revenue: number;
  };
}

// ============================================
// GIRO-SPECIFIC COLLECTIONS (Dynamic per tenant)
// ============================================

/**
 * Estructura base para colecciones específicas de giro
 * Cada giro define sus propias colecciones en giroDefinition.dataSchema
 */

// Ejemplo: Restaurante
export interface RestaurantCollections {
  // tenants/{tenantId}/menu
  menu: MenuCategoryDoc[];
  // tenants/{tenantId}/orders
  orders: OrderDoc[];
  // tenants/{tenantId}/tables
  tables: TableDoc[];
  // tenants/{tenantId}/reservations
  reservations: ReservationDoc[];
  // tenants/{tenantId}/inventory
  inventory: InventoryItemDoc[];
}

export interface MenuCategoryDoc {
  id: string;
  name: string;
  description?: string;
  image?: string;
  sortOrder: number;
  isActive: boolean;
  items: MenuItemDoc[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItemDoc {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  image?: string;
  allergens: string[];
  dietaryTags: string[]; // vegano, sin gluten, etc.
  prepTime: number; // minutos
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  inventory?: { track: boolean; quantity?: number; unit?: string };
  variations?: MenuVariationDoc[];
  addons?: MenuAddonDoc[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuVariationDoc {
  id: string;
  name: string;
  priceAdjustment: number;
  isDefault: boolean;
}

export interface MenuAddonDoc {
  id: string;
  name: string;
  price: number;
  required: boolean;
  maxQuantity: number;
}

export interface TableDoc {
  id: string;
  number: string;
  name?: string;
  capacity: number;
  zone: string; // terraza, interior, privado
  status: 'free' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
  qrCode?: string;
  position?: { x: number; y: number };
  createdAt: Date;
  updatedAt: Date;
}

export interface ReservationDoc {
  id: string;
  customerId: string;
  tableId?: string;
  status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';
  partySize: number;
  date: Date;
  time: string; // HH:mm
  duration: number; // minutos
  specialRequests?: string;
  source: 'walkin' | 'phone' | 'online' | 'widget';
  assignedStaffId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderDoc {
  id: string;
  tenantId: string;
  customerId?: string;
  tableId?: string;
  type: 'dine_in' | 'takeout' | 'delivery' | 'drive_thru';
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled';
  items: OrderItemDoc[];
  totals: OrderTotalsDoc;
  payment?: PaymentDoc;
  timeline: OrderTimelineDoc[];
  notes?: string;
  source: 'pos' | 'online' | 'kiosk' | 'widget';
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItemDoc {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  variations: { name: string; priceAdjustment: number }[];
  addons: { id: string; name: string; price: number }[];
  status: 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';
  notes?: string;
  kitchenStation?: string;
}

export interface OrderTotalsDoc {
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  total: number;
  currency: string;
}

export interface PaymentDoc {
  id: string;
  method: 'cash' | 'card' | 'transfer' | 'wallet' | 'split';
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'partial';
  amount: number;
  currency: string;
  transactionId?: string;
  splitPayments?: SplitPaymentDoc[];
  processedAt?: Date;
}

export interface SplitPaymentDoc {
  method: string;
  amount: number;
  reference?: string;
}

export interface OrderTimelineDoc {
  id: string;
  status: string;
  description: string;
  userId?: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

export interface InventoryItemDoc {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  currentStock: number;
  minStock: number;
  maxStock?: number;
  cost: number;
  supplierId?: string;
  batchTracking: boolean;
  expiryTracking: boolean;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Ejemplo: Gimnasio
export interface GymCollections {
  // tenants/{tenantId}/memberships
  memberships: MembershipDoc[];
  // tenants/{tenantId}/classes
  classes: ClassDoc[];
  // tenants/{tenantId}/bookings
  bookings: ClassBookingDoc[];
  // tenants/{tenantId}/equipment
  equipment: EquipmentDoc[];
  // tenants/{tenantId}/trainers
  trainers: TrainerDoc[];
}

export interface MembershipDoc {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: 'monthly' | 'quarterly' | 'yearly';
  features: string[];
  accessLevel: 'basic' | 'premium' | 'vip';
  maxVisitsPerPeriod?: number;
  includedClasses: boolean;
  includedTrainer: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClassDoc {
  id: string;
  name: string;
  description: string;
  trainerId: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration: number; // minutos
  capacity: number;
  schedule: ClassScheduleDoc[];
  location: string;
  requiredEquipment: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClassScheduleDoc {
  dayOfWeek: number; // 0-6
  startTime: string; // HH:mm
  endTime: string;
  recurrence: 'weekly' | 'biweekly' | 'monthly';
  exceptions: Date[];
}

export interface ClassBookingDoc {
  id: string;
  classId: string;
  customerId: string;
  status: 'booked' | 'attended' | 'cancelled' | 'no_show' | 'waitlist';
  bookedAt: Date;
  checkedInAt?: Date;
  cancelledAt?: Date;
  cancellationReason?: string;
  waitlistPosition?: number;
}

export interface EquipmentDoc {
  id: string;
  name: string;
  category: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: Date;
  warrantyExpiry?: Date;
  status: 'available' | 'in_use' | 'maintenance' | 'broken' | 'retired';
  location: string;
  qrCode?: string;
  maintenanceLog: MaintenanceLogDoc[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MaintenanceLogDoc {
  id: string;
  date: Date;
  type: 'preventive' | 'corrective' | 'inspection';
  description: string;
  performedBy: string;
  cost?: number;
  nextMaintenanceDate?: Date;
}

export interface TrainerDoc {
  id: string; // user UID
  profile: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatar?: string;
    bio: string;
    certifications: string[];
    specialties: string[];
  };
  schedule: ScheduleDoc;
  metrics: TrainerMetricsDoc;
  status: 'active' | 'inactive' | 'on_leave';
  hireDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TrainerMetricsDoc {
  totalClasses: number;
  totalClients: number;
  avgRating: number;
  revenue: number;
  thisMonth: {
    classes: number;
    clients: number;
    revenue: number;
  };
}

// ============================================
// INDEX DEFINITIONS
// ============================================

export const FIRESTORE_INDEXES = {
  // Root collections
  tenants: [
    { fields: [{ field: 'ownerId', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'status', order: 'asc' }, { field: 'giro', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'slug', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'plan', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
  ],
  sites: [
    { fields: [{ field: 'tenantId', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'templateId', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
  ],
  templates: [
    { fields: [{ field: 'giro', order: 'asc' }, { field: 'isActive', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'category', order: 'asc' }, { field: 'isActive', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
  ],
  users: [
    { fields: [{ field: 'role', order: 'asc' }, { field: 'isActive', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'tenantId', order: 'asc' }, { field: 'role', order: 'asc' }], queryScope: 'collection' },
  ],
  deliveries: [
    { fields: [{ field: 'fromTenantId', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'toTenantId', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collection' },
    { fields: [{ field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
  ],
  activityLog: [
    { fields: [{ field: 'userId', order: 'asc' }, { field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
    { fields: [{ field: 'tenantId', order: 'asc' }, { field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
    { fields: [{ field: 'type', order: 'asc' }, { field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
  ],
  media: [
    { fields: [{ field: 'tenantId', order: 'asc' }, { field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
    { fields: [{ field: 'uploadedBy', order: 'asc' }, { field: 'createdAt', order: 'desc' }], queryScope: 'collection' },
  ],

  // Tenant subcollections (collectionGroup indexes)
  'tenantUsers': [
    { fields: [{ field: 'role', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
  ],
  'tenantModules': [
    { fields: [{ field: 'moduleId', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
  ],
  'tenantCustomers': [
    { fields: [{ field: 'email', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'loyaltyPoints', order: 'desc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'createdAt', order: 'desc' }], queryScope: 'collectionGroup' },
  ],
  'tenantStaff': [
    { fields: [{ field: 'status', order: 'asc' }, { field: 'role', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'profile.email', order: 'asc' }], queryScope: 'collectionGroup' },
  ],

  // Giro-specific (collectionGroup)
  'menuItems': [
    { fields: [{ field: 'categoryId', order: 'asc' }, { field: 'isAvailable', order: 'asc' }, { field: 'sortOrder', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'isFeatured', order: 'asc' }, { field: 'isAvailable', order: 'asc' }], queryScope: 'collectionGroup' },
  ],
  'orders': [
    { fields: [{ field: 'customerId', order: 'asc' }, { field: 'createdAt', order: 'desc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'status', order: 'asc' }, { field: 'createdAt', order: 'desc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'tableId', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'type', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
  ],
  'reservations': [
    { fields: [{ field: 'customerId', order: 'asc' }, { field: 'date', order: 'desc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'date', order: 'asc' }, { field: 'time', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'tableId', order: 'asc' }, { field: 'date', order: 'asc' }], queryScope: 'collectionGroup' },
  ],
  'classBookings': [
    { fields: [{ field: 'customerId', order: 'asc' }, { field: 'bookedAt', order: 'desc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'classId', order: 'asc' }, { field: 'status', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'status', order: 'asc' }, { field: 'bookedAt', order: 'desc' }], queryScope: 'collectionGroup' },
  ],
  'inventory': [
    { fields: [{ field: 'category', order: 'asc' }, { field: 'currentStock', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'supplierId', order: 'asc' }], queryScope: 'collectionGroup' },
    { fields: [{ field: 'currentStock', order: 'asc' }, { field: 'minStock', order: 'asc' }], queryScope: 'collectionGroup' },
  ],
} as const;

// ============================================
// SECURITY RULES HELPERS
// ============================================

export const SECURITY_RULES_FUNCTIONS = `
// Funciones helper para reglas de seguridad

function isSignedIn() {
  return request.auth != null;
}

function getUserData() {
  return get(/databases/$(database)/documents/users/$(request.auth.uid)).data;
}

function getUserRole() {
  return getUserData().role;
}

function getUserTenantId() {
  return getUserData().tenantId;
}

function isSuperAdmin() {
  return getUserRole() == 'super_admin';
}

function isBusinessOwner() {
  return getUserRole() == 'business_owner';
}

function isBusinessStaff() {
  return getUserRole() == 'business_staff';
}

function isCustomer() {
  return getUserRole() == 'customer';
}

function hasTenantAccess(tenantId) {
  if (isSuperAdmin()) return true;
  return getUserTenantId() == tenantId;
}

function hasTenantRole(tenantId, roles) {
  if (isSuperAdmin()) return true;
  if (!hasTenantAccess(tenantId)) return false;
  let userData = getUserData();
  return userData.tenantId == tenantId && roles.hasAny(userData.permissions);
}

function isTenantOwner(tenantId) {
  if (isSuperAdmin()) return true;
  let tenant = get(/databases/$(database)/documents/tenants/$(tenantId)).data;
  return tenant.ownerId == request.auth.uid;
}

function canManageTenant(tenantId) {
  return isSuperAdmin() || isTenantOwner(tenantId) || hasTenantRole(tenantId, ['manage_tenant']);
}

function canManageSite(siteId) {
  let site = get(/databases/$(database)/documents/sites/$(siteId)).data;
  return canManageTenant(site.tenantId);
}

function canAccessModule(tenantId, moduleId) {
  if (isSuperAdmin()) return true;
  let module = get(/databases/$(database)/documents/tenants/$(tenantId)/modules/$(moduleId)).data;
  return module != null && module.status == 'active';
}

function validateTenantData(data, requiredFields) {
  return data.keys().hasAll(requiredFields);
}

function validateSiteData(data) {
  let required = ['tenantId', 'templateId', 'name', 'status', 'pages', 'globalStyles'];
  return validateTenantData(data, required);
}

function validateTemplateData(data) {
  let required = ['giro', 'name', 'description', 'thumbnail', 'blocks', 'globalStyles'];
  return validateTenantData(data, required);
}
`;
