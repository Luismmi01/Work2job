/**
 * Work2Job - Admin Business Store
 * Administración de negocios, sitios web, precios por panel y facturación.
 *
 * Persistencia local (demo), igual que el resto del panel de administración.
 * El ciclo de cobro funciona así: al llegar la fecha de corte se muestran 4 días
 * de aviso y, si no se registra el pago, el panel del negocio queda suspendido.
 */

'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ADMIN_PANELS } from './panels';
import { demoNow } from '@/core/demo/demo-clock';
import {
  buildDomainDnsRecords,
  createDefaultDomainConfig,
  markDomainVerified,
  type BusinessDomainConfig,
} from '@/core/domains/domain-config';

export const BILLING_GRACE_DAYS = 4;
export const WORK2JOB_WEBSITE = 'www.work2job.com';
const DAY_MS = 24 * 60 * 60 * 1000;

export type BillingCycle = 'monthly' | 'yearly';
export type BusinessAccountStatus = 'invited' | 'activated';
export type BusinessStatus = 'pending_setup' | 'active';

export interface PanelPrice {
  panelId: string;
  monthly: number;
  yearly: number;
  currency: string;
}

export type PromotionKind =
  | 'free_days'
  | 'free_months'
  | 'fixed_discount'
  | 'percent_discount'
  | 'month_bundle';

export type PromotionAudience = 'all' | 'new_customers' | 'customer';

export interface PanelPromotion {
  id: string;
  panelId: string;
  name: string;
  kind: PromotionKind;
  active: boolean;
  /** Vigencia de la campaña. Formato YYYY-MM-DD. */
  startDate: string;
  endDate?: string;
  /** Días gratis (prueba o cortesía). */
  freeDays?: number;
  /** Meses gratis. */
  freeMonths?: number;
  /** Descuento fijo en dinero. */
  discountAmount?: number;
  /** Descuento porcentual. */
  discountPercent?: number;
  /** Duración del descuento en meses. Si es "de por vida", lifetime = true. */
  durationMonths?: number;
  lifetime?: boolean;
  /** Conjunto de meses: paga X meses y recibe Y adicionales gratis. */
  bundlePaidMonths?: number;
  bundleFreeMonths?: number;
  audience: PromotionAudience;
  customerEmail?: string;
  createdAt: string;
}

export interface BusinessBranding {
  name: string;
  tagline: string;
  logo?: string;
  phone?: string;
  address?: string;
  websiteUrl?: string;
}

export interface BusinessBilling {
  price: number;
  cycle: BillingCycle;
  /** Fecha en la que vence el pago (corte). Formato YYYY-MM-DD. */
  cutoffDate: string;
  lastPaymentAt?: string;
}

export interface ManagedBusiness {
  id: string;
  email: string;
  panelId: string;
  accountStatus: BusinessAccountStatus;
  status: BusinessStatus;
  websiteId?: string;
  branding: BusinessBranding;
  billing: BusinessBilling;
  /** Dominio personalizado del negocio (fundación, verificación DNS). */
  domain: BusinessDomainConfig;
  createdAt: string;
  activatedAt?: string;
}

export interface ManagedWebsite {
  id: string;
  name: string;
  panelId: string;
  status: 'draft' | 'published';
  mode: 'own' | 'inherit';
  inheritedFrom?: string;
  branding: BusinessBranding;
  deliveredToEmail?: string;
  deliveredBusinessId?: string;
  createdAt: string;
}

export interface AdminStoreData {
  businesses: ManagedBusiness[];
  websites: ManagedWebsite[];
  prices: Record<string, PanelPrice>;
  promotions: PanelPromotion[];
  payments: PaymentRecord[];
  activeBusinessId: string;
}

export interface BillingState {
  phase: 'ok' | 'warning' | 'suspended';
  cutoffDate: string;
  suspensionDate: string;
  /** Días restantes para el corte (negativo si ya pasó). */
  daysUntilCutoff: number;
  /** Días restantes para la suspensión (0 cuando ya está suspendido). */
  daysUntilSuspension: number;
}

export type PaymentMethod = 'manual' | 'transfer' | 'card';

/** Pago registrado en el historial. Base de las analíticas del admin. */
export interface PaymentRecord {
  id: string;
  businessId: string;
  panelId: string;
  amount: number;
  currency: string;
  cycle: BillingCycle;
  /** Fecha y hora del pago en formato ISO. */
  paidAt: string;
  /** Corte anterior y nuevo corte tras el pago. */
  cutoffBefore: string;
  cutoffAfter: string;
  method: PaymentMethod;
  note?: string;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  manual: 'Efectivo / manual',
  transfer: 'Transferencia',
  card: 'Tarjeta',
};

const STORAGE_KEY = 'w2j.admin.businesses.v1';
const CHANGE_EVENT = 'w2j:admin-businesses-change';

// ============================================
// PRECIOS POR DEFECTO
// ============================================

const FALLBACK_PRICE: PanelPrice = {
  panelId: 'default',
  monthly: 499,
  yearly: 4990,
  currency: 'MXN',
};

const DEFAULT_PRICES: Record<string, PanelPrice> = {
  landing: { panelId: 'landing', monthly: 499, yearly: 4990, currency: 'MXN' },
};

export function getDefaultPanelPrice(panelId: string): PanelPrice {
  const base = DEFAULT_PRICES[panelId] ?? FALLBACK_PRICE;
  return { ...base, panelId };
}

function buildDefaultPrices(): Record<string, PanelPrice> {
  return ADMIN_PANELS.reduce<Record<string, PanelPrice>>((acc, panel) => {
    acc[panel.id] = getDefaultPanelPrice(panel.id);
    return acc;
  }, {});
}

// ============================================
// FECHAS Y FACTURACIÓN
// ============================================

export function toDateOnly(value: Date | number): string {
  const date = value instanceof Date ? value : new Date(value);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateOnly(value: string): number {
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return Number.NaN;
  return new Date(year, month - 1, day).getTime();
}

export function addDays(value: Date | number, days: number): Date {
  const date = value instanceof Date ? new Date(value) : new Date(value);
  date.setDate(date.getDate() + days);
  return date;
}

export function addBillingCycle(value: Date | number, cycle: BillingCycle): Date {
  return addDays(value, cycle === 'yearly' ? 365 : 30);
}

export function getBillingState(billing: BusinessBilling, now: number = Date.now()): BillingState {
  const cutoffMs = parseDateOnly(billing.cutoffDate);
  const safeCutoffMs = Number.isNaN(cutoffMs) ? now : cutoffMs;
  const suspensionMs = safeCutoffMs + BILLING_GRACE_DAYS * DAY_MS;

  const phase: BillingState['phase'] =
    now >= suspensionMs ? 'suspended' : now >= safeCutoffMs ? 'warning' : 'ok';

  return {
    phase,
    cutoffDate: toDateOnly(safeCutoffMs),
    suspensionDate: toDateOnly(suspensionMs),
    daysUntilCutoff: Math.ceil((safeCutoffMs - now) / DAY_MS),
    daysUntilSuspension: Math.max(0, Math.ceil((suspensionMs - now) / DAY_MS)),
  };
}

export function formatStoreDate(value: string): string {
  const ms = parseDateOnly(value);
  if (Number.isNaN(ms)) return value;
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(ms));
}

export function formatPrice(amount: number, currency = 'MXN'): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

// ============================================
// DATOS INICIALES (DEMO)
// ============================================

function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function createSeedData(): AdminStoreData {
  const now = demoNow();
  const prices = buildDefaultPrices();
  const landingPrice = prices.landing ?? getDefaultPanelPrice('landing');
  const createdAt = now.toISOString();

  const coffeeBranding: BusinessBranding = {
    name: 'Café La Esquina',
    tagline: 'Café de especialidad y panadería artesanal, hecho con amor.',
    phone: '+52 55 1234 5678',
    address: 'Av. Reforma 123, Ciudad de México',
    websiteUrl: 'https://cafelaesquina.work2job.com',
  };

  const barberBranding: BusinessBranding = {
    name: 'Barbería El Corte',
    tagline: 'Cortes clásicos con un toque moderno.',
    phone: '',
    address: '',
    websiteUrl: 'https://barberiaelcorte.work2job.com',
  };

  const gymBranding: BusinessBranding = {
    name: 'Gimnasio Fuerza',
    tagline: 'Entrenamiento personalizado para todos los niveles.',
    phone: '+52 55 9876 5432',
    address: 'Av. Insurgentes 456, Ciudad de México',
    websiteUrl: 'https://gimnasiofuerza.work2job.com',
  };

  const studioBranding: BusinessBranding = {
    name: 'Estudio Luz',
    tagline: 'Fotografía profesional y contenido para marcas.',
    phone: '',
    address: '',
    websiteUrl: 'https://estudioluz.work2job.com',
  };

  const bakeryBranding: BusinessBranding = {
    name: 'Dulce Hogar',
    tagline: 'Repostería artesanal para cada ocasión.',
    phone: '',
    address: '',
    websiteUrl: 'https://dulcehogar.work2job.com',
  };

  const businesses: ManagedBusiness[] = [
    {
      id: 'biz-cafe',
      email: 'demo@cafelaesquina.com',
      panelId: 'landing',
      accountStatus: 'activated',
      status: 'active',
      websiteId: 'site-cafe',
      branding: coffeeBranding,
      billing: {
        price: landingPrice.monthly,
        cycle: 'monthly',
        cutoffDate: toDateOnly(addDays(now, 18)),
      },
      domain: markDomainVerified(
        {
          hostname: 'cafelaesquina.com',
          status: 'pending_verification',
          verificationToken: 'w2j-demo-cafe',
          dnsRecords: buildDomainDnsRecords('cafelaesquina.com', 'w2j-demo-cafe'),
          requestedAt: createdAt,
        },
        createdAt
      ),
      createdAt: addDays(now, -240).toISOString(),
      activatedAt: addDays(now, -240).toISOString(),
    },
    {
      id: 'biz-barberia',
      email: 'barberia@example.com',
      panelId: 'landing',
      accountStatus: 'invited',
      status: 'pending_setup',
      websiteId: 'site-barberia',
      branding: barberBranding,
      billing: {
        price: landingPrice.monthly,
        cycle: 'monthly',
        cutoffDate: toDateOnly(addDays(now, 6)),
      },
      domain: createDefaultDomainConfig(),
      createdAt: addDays(now, -12).toISOString(),
    },
    {
      id: 'biz-gimnasio',
      email: 'contacto@gimnasiofuerza.com',
      panelId: 'landing',
      accountStatus: 'activated',
      status: 'active',
      branding: gymBranding,
      billing: {
        price: landingPrice.yearly,
        cycle: 'yearly',
        cutoffDate: toDateOnly(addDays(now, 210)),
      },
      domain: createDefaultDomainConfig(),
      createdAt: addDays(now, -430).toISOString(),
      activatedAt: addDays(now, -430).toISOString(),
    },
    {
      id: 'biz-estudio',
      email: 'hola@estudioluz.com',
      panelId: 'landing',
      accountStatus: 'activated',
      status: 'active',
      branding: studioBranding,
      billing: {
        price: landingPrice.monthly,
        cycle: 'monthly',
        // Corte vencido: está dentro de los 4 días de gracia.
        cutoffDate: toDateOnly(addDays(now, -2)),
      },
      domain: createDefaultDomainConfig(),
      createdAt: addDays(now, -150).toISOString(),
      activatedAt: addDays(now, -150).toISOString(),
    },
    {
      id: 'biz-dulce',
      email: 'pedidos@dulcehogar.com',
      panelId: 'landing',
      accountStatus: 'activated',
      status: 'active',
      branding: bakeryBranding,
      billing: {
        price: landingPrice.monthly,
        cycle: 'monthly',
        // Corte vencido hace más de la gracia: servicio suspendido.
        cutoffDate: toDateOnly(addDays(now, -10)),
      },
      domain: createDefaultDomainConfig(),
      createdAt: addDays(now, -190).toISOString(),
      activatedAt: addDays(now, -190).toISOString(),
    },
  ];

  const payments: PaymentRecord[] = [];
  const addHistory = (business: ManagedBusiness, count: number, method: PaymentMethod) => {
    const stepDays = business.billing.cycle === 'yearly' ? 365 : 30;
    for (let index = count; index >= 1; index -= 1) {
      const paidAt = addDays(now, -stepDays * index);
      const record: PaymentRecord = {
        id: `pay-${business.id}-${index}`,
        businessId: business.id,
        panelId: business.panelId,
        amount: business.billing.price,
        currency: landingPrice.currency,
        cycle: business.billing.cycle,
        paidAt: paidAt.toISOString(),
        cutoffBefore: toDateOnly(paidAt),
        cutoffAfter: toDateOnly(addBillingCycle(paidAt, business.billing.cycle)),
        method,
        note: 'Pago de demostración',
      };
      payments.push(record);
      business.billing.lastPaymentAt = record.paidAt;
    }
  };

  addHistory(businesses[0], 8, 'card');
  addHistory(businesses[2], 2, 'transfer');
  addHistory(businesses[3], 6, 'card');
  addHistory(businesses[4], 4, 'manual');

  const websites: ManagedWebsite[] = [
    {
      id: 'site-cafe',
      name: 'Café La Esquina',
      panelId: 'landing',
      status: 'published',
      mode: 'own',
      branding: coffeeBranding,
      deliveredToEmail: 'demo@cafelaesquina.com',
      deliveredBusinessId: 'biz-cafe',
      createdAt,
    },
    {
      id: 'site-barberia',
      name: 'Barbería El Corte',
      panelId: 'landing',
      status: 'draft',
      mode: 'inherit',
      inheritedFrom: 'site-cafe',
      branding: barberBranding,
      deliveredToEmail: 'barberia@example.com',
      deliveredBusinessId: 'biz-barberia',
      createdAt,
    },
  ];

  const promotions: PanelPromotion[] = [
    {
      id: 'promo-landing-2meses',
      panelId: 'landing',
      name: '2 meses gratis',
      kind: 'free_months',
      active: true,
      startDate: toDateOnly(addDays(now, -5)),
      endDate: toDateOnly(addDays(now, 30)),
      freeMonths: 2,
      audience: 'new_customers',
      createdAt,
    },
  ];

  return {
    businesses,
    websites,
    prices,
    promotions,
    payments,
    activeBusinessId: businesses[0].id,
  };
}

// ============================================
// PERSISTENCIA
// ============================================

function normalizeStore(parsed: Partial<AdminStoreData>): AdminStoreData {
  const seed = createSeedData();
  const prices = { ...seed.prices, ...(parsed.prices ?? {}) };
  const rawBusinesses = parsed.businesses ?? seed.businesses;
  const businesses = rawBusinesses.map((business) => ({
    ...business,
    domain: business.domain ?? createDefaultDomainConfig(),
  }));
  const websites = parsed.websites ?? seed.websites;
  const activeBusinessId =
    parsed.activeBusinessId && businesses.some((b) => b.id === parsed.activeBusinessId)
      ? parsed.activeBusinessId
      : businesses[0]?.id ?? seed.activeBusinessId;

  return {
    businesses,
    websites,
    prices,
    promotions: parsed.promotions ?? seed.promotions,
    payments: parsed.payments ?? seed.payments,
    activeBusinessId,
  };
}

export function readAdminStore(): AdminStoreData {
  if (typeof window === 'undefined') return createSeedData();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedData();
    return normalizeStore(JSON.parse(raw) as Partial<AdminStoreData>);
  } catch {
    return createSeedData();
  }
}

function writeAdminStore(data: AdminStoreData): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    throw new Error('No hay espacio suficiente para guardar los datos del negocio.');
  }
}

function mutateStore(mutator: (data: AdminStoreData) => AdminStoreData): AdminStoreData {
  const next = mutator(readAdminStore());
  writeAdminStore(next);
  return next;
}

export function resetAdminStore(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

// ============================================
// SELECCIÓN / CONSULTAS
// ============================================

export function getActiveBusiness(data: AdminStoreData = readAdminStore()): ManagedBusiness | undefined {
  return data.businesses.find((business) => business.id === data.activeBusinessId) ?? data.businesses[0];
}

export function findBusinessByEmail(email: string): ManagedBusiness | undefined {
  const normalized = email.trim().toLowerCase();
  return readAdminStore().businesses.find((business) => business.email.toLowerCase() === normalized);
}

export function setActiveBusiness(businessId: string): void {
  mutateStore((data) => ({ ...data, activeBusinessId: businessId }));
}

// ============================================
// NEGOCIOS
// ============================================

export interface NewBusinessInput {
  email: string;
  name?: string;
  panelId: string;
  websiteId?: string;
  branding?: Partial<BusinessBranding>;
  billingCycle?: BillingCycle;
  price?: number;
}

export function createBusiness(input: NewBusinessInput): ManagedBusiness {
  const now = new Date();
  const price = input.price ?? readAdminStore().prices[input.panelId]?.monthly ?? getDefaultPanelPrice(input.panelId).monthly;
  const cycle = input.billingCycle ?? 'monthly';

  const business: ManagedBusiness = {
    id: createId('biz'),
    email: input.email.trim().toLowerCase(),
    panelId: input.panelId,
    accountStatus: 'invited',
    status: 'pending_setup',
    websiteId: input.websiteId,
    branding: {
      name: input.branding?.name ?? input.name ?? '',
      tagline: input.branding?.tagline ?? '',
      logo: input.branding?.logo,
      phone: input.branding?.phone ?? '',
      address: input.branding?.address ?? '',
      websiteUrl: input.branding?.websiteUrl ?? '',
    },
    billing: {
      price,
      cycle,
      cutoffDate: toDateOnly(addBillingCycle(now, cycle)),
    },
    domain: createDefaultDomainConfig(),
    createdAt: now.toISOString(),
  };

  mutateStore((data) => ({ ...data, businesses: [business, ...data.businesses] }));
  return business;
}

export type BusinessPatch = Partial<
  Pick<ManagedBusiness, 'email' | 'panelId' | 'accountStatus' | 'status' | 'websiteId' | 'activatedAt'>
> & {
  branding?: Partial<BusinessBranding>;
  billing?: Partial<BusinessBilling>;
  domain?: Partial<BusinessDomainConfig>;
};

function definedEntries<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined)
  ) as Partial<T>;
}

export function updateBusiness(businessId: string, patch: BusinessPatch): void {
  const topLevel = definedEntries({
    email: patch.email,
    panelId: patch.panelId,
    accountStatus: patch.accountStatus,
    status: patch.status,
    websiteId: patch.websiteId,
    activatedAt: patch.activatedAt,
  });
  const brandingPatch = definedEntries(patch.branding ?? {});
  const billingPatch = definedEntries(patch.billing ?? {});
  const domainPatch = definedEntries(patch.domain ?? {});

  mutateStore((data) => ({
    ...data,
    businesses: data.businesses.map((business) => {
      if (business.id !== businessId) return business;
      return {
        ...business,
        ...topLevel,
        branding: { ...business.branding, ...brandingPatch },
        billing: { ...business.billing, ...billingPatch },
        domain: { ...(business.domain ?? createDefaultDomainConfig()), ...domainPatch },
      };
    }),
  }));
}

export function deleteBusiness(businessId: string): void {
  mutateStore((data) => {
    const businesses = data.businesses.filter((business) => business.id !== businessId);
    return {
      ...data,
      businesses,
      activeBusinessId:
        data.activeBusinessId === businessId ? businesses[0]?.id ?? '' : data.activeBusinessId,
    };
  });
}

export function updateBusinessDomain(businessId: string, domain: BusinessDomainConfig): void {
  updateBusiness(businessId, { domain });
}

export function verifyBusinessDomain(businessId: string, checkedAt?: string): void {
  const business = readAdminStore().businesses.find((item) => item.id === businessId);
  if (!business) return;
  updateBusiness(businessId, {
    domain: markDomainVerified(business.domain ?? createDefaultDomainConfig(), checkedAt),
  });
}

export interface RegisterPaymentOptions {
  amount?: number;
  method?: PaymentMethod;
  note?: string;
  paidAt?: string;
}

export function registerPayment(
  businessId: string,
  options: RegisterPaymentOptions = {}
): PaymentRecord | undefined {
  const now = new Date();
  let saved: PaymentRecord | undefined;

  mutateStore((data) => {
    const business = data.businesses.find((item) => item.id === businessId);
    if (!business) return data;

    const currentCutoff = parseDateOnly(business.billing.cutoffDate);
    const base = Number.isNaN(currentCutoff)
      ? now
      : new Date(Math.max(now.getTime(), currentCutoff));
    const cutoffAfter = toDateOnly(addBillingCycle(base, business.billing.cycle));
    const paidAt = options.paidAt ?? now.toISOString();

    const record: PaymentRecord = {
      id: createId('pay'),
      businessId: business.id,
      panelId: business.panelId,
      amount: options.amount ?? business.billing.price,
      currency: data.prices[business.panelId]?.currency ?? 'MXN',
      cycle: business.billing.cycle,
      paidAt,
      cutoffBefore: business.billing.cutoffDate,
      cutoffAfter,
      method: options.method ?? 'manual',
      note: options.note,
    };
    saved = record;

    return {
      ...data,
      payments: [record, ...data.payments],
      businesses: data.businesses.map((item) =>
        item.id === businessId
          ? {
              ...item,
              status: 'active',
              billing: {
                ...item.billing,
                lastPaymentAt: paidAt,
                cutoffDate: cutoffAfter,
              },
            }
          : item
      ),
    };
  });

  return saved;
}

export function setBusinessCutoff(businessId: string, cutoffDate: string): void {
  updateBusiness(businessId, { billing: { cutoffDate } });
}

export function simulateCutoff(businessId: string, daysAgo = 1): void {
  updateBusiness(businessId, { billing: { cutoffDate: toDateOnly(addDays(new Date(), -daysAgo)) } });
}

// ============================================
// SITIOS WEB
// ============================================

export interface NewWebsiteInput {
  name: string;
  panelId: string;
  mode: 'own' | 'inherit';
  inheritedFrom?: string;
  branding?: Partial<BusinessBranding>;
}

export function createWebsite(input: NewWebsiteInput): ManagedWebsite {
  const data = readAdminStore();
  const inherited = input.inheritedFrom
    ? data.websites.find((website) => website.id === input.inheritedFrom)
    : undefined;

  const branding: BusinessBranding = {
    name: inherited?.branding.name ?? input.branding?.name ?? input.name,
    tagline: inherited?.branding.tagline ?? input.branding?.tagline ?? '',
    logo: inherited?.branding.logo ?? input.branding?.logo,
    phone: inherited?.branding.phone ?? input.branding?.phone ?? '',
    address: inherited?.branding.address ?? input.branding?.address ?? '',
    websiteUrl: inherited?.branding.websiteUrl ?? input.branding?.websiteUrl ?? '',
  };

  const website: ManagedWebsite = {
    id: createId('site'),
    name: input.name.trim(),
    // Al heredar, el panel se vincula automáticamente al de la página origen.
    panelId: inherited?.panelId ?? input.panelId,
    status: 'draft',
    mode: input.mode,
    inheritedFrom: input.mode === 'inherit' ? input.inheritedFrom : undefined,
    branding,
    createdAt: new Date().toISOString(),
  };

  mutateStore((store) => ({ ...store, websites: [website, ...store.websites] }));
  return website;
}

export type WebsitePatch = Partial<Omit<ManagedWebsite, 'branding'>> & {
  branding?: Partial<BusinessBranding>;
};

export function updateWebsite(websiteId: string, patch: WebsitePatch): void {
  const { branding, ...rest } = patch;
  const topLevel = definedEntries(rest);
  const brandingPatch = definedEntries(branding ?? {});

  mutateStore((data) => ({
    ...data,
    websites: data.websites.map((website) => {
      if (website.id !== websiteId) return website;
      return {
        ...website,
        ...topLevel,
        branding: { ...website.branding, ...brandingPatch },
      };
    }),
  }));
}

export function deleteWebsite(websiteId: string): void {
  mutateStore((data) => ({
    ...data,
    websites: data.websites.filter((website) => website.id !== websiteId),
  }));
}

/**
 * Entrega un sitio web a un negocio con solo su correo.
 * Si el negocio no existe, se crea una invitación pendiente de activación.
 */
export function deliverWebsite(websiteId: string, email: string): ManagedBusiness {
  const normalizedEmail = email.trim().toLowerCase();
  const website = readAdminStore().websites.find((item) => item.id === websiteId);
  if (!website) throw new Error('El sitio web no existe.');

  const existing = findBusinessByEmail(normalizedEmail);

  if (existing) {
    updateBusiness(existing.id, {
      websiteId: website.id,
      panelId: website.panelId,
      branding: website.branding,
      status: existing.accountStatus === 'activated' ? 'active' : existing.status,
    });
    updateWebsite(website.id, {
      status: 'published',
      deliveredToEmail: normalizedEmail,
      deliveredBusinessId: existing.id,
    });
    return { ...existing, websiteId: website.id, panelId: website.panelId, branding: { ...existing.branding, ...website.branding } };
  }

  const business = createBusiness({
    email: normalizedEmail,
    name: website.branding.name,
    panelId: website.panelId,
    websiteId: website.id,
    branding: website.branding,
  });

  updateWebsite(website.id, {
    status: 'published',
    deliveredToEmail: normalizedEmail,
    deliveredBusinessId: business.id,
  });

  return business;
}

// ============================================
// PRECIOS
// ============================================

export function setPanelPrice(panelId: string, patch: Partial<Omit<PanelPrice, 'panelId'>>): void {
  mutateStore((data) => ({
    ...data,
    prices: {
      ...data.prices,
      [panelId]: { ...getDefaultPanelPrice(panelId), ...data.prices[panelId], ...patch, panelId },
    },
  }));
}

// ============================================
// PROMOCIONES
// ============================================

export const PROMOTION_KIND_LABELS: Record<PromotionKind, string> = {
  free_days: 'Días gratis',
  free_months: 'Meses gratis',
  fixed_discount: 'Descuento fijo',
  percent_discount: 'Descuento porcentual',
  month_bundle: 'Conjunto de meses',
};

export const PROMOTION_AUDIENCE_LABELS: Record<PromotionAudience, string> = {
  all: 'Todos los clientes',
  new_customers: 'Clientes nuevos',
  customer: 'Un cliente específico',
};

export function isPromotionActive(promotion: PanelPromotion, now: number = Date.now()): boolean {
  if (!promotion.active) return false;

  const start = parseDateOnly(promotion.startDate);
  if (!Number.isNaN(start) && now < start) return false;

  if (promotion.endDate) {
    const end = parseDateOnly(promotion.endDate);
    // El último día de vigencia se incluye completo.
    if (!Number.isNaN(end) && now > end + DAY_MS - 1) return false;
  }

  return true;
}

export function promotionAppliesToEmail(promotion: PanelPromotion, email?: string): boolean {
  if (promotion.audience !== 'customer') return true;
  if (!email) return false;
  return promotion.customerEmail?.trim().toLowerCase() === email.trim().toLowerCase();
}

export function getActivePromotionsForPanel(
  promotions: PanelPromotion[],
  panelId: string,
  options: { email?: string; publicOnly?: boolean; now?: number } = {}
): PanelPromotion[] {
  const now = options.now ?? Date.now();
  return promotions.filter((promotion) => {
    if (promotion.panelId !== panelId) return false;
    if (!isPromotionActive(promotion, now)) return false;
    if (options.publicOnly && promotion.audience === 'customer') return false;
    return promotionAppliesToEmail(promotion, options.email);
  });
}

export function describePromotion(
  promotion: PanelPromotion,
  price?: number,
  currency = 'MXN'
): string {
  switch (promotion.kind) {
    case 'free_days':
      return `${promotion.freeDays ?? 0} días gratis`;
    case 'free_months':
      return `${promotion.freeMonths ?? 0} ${promotion.freeMonths === 1 ? 'mes gratis' : 'meses gratis'}`;
    case 'fixed_discount': {
      const base = `${formatPrice(promotion.discountAmount ?? 0, currency)} de descuento`;
      if (promotion.lifetime) return `${base} de por vida`;
      if (promotion.durationMonths) return `${base} por ${promotion.durationMonths} meses`;
      return base;
    }
    case 'percent_discount': {
      const base = `${promotion.discountPercent ?? 0}% de descuento`;
      if (promotion.lifetime) return `${base} de por vida`;
      if (promotion.durationMonths) return `${base} por ${promotion.durationMonths} meses`;
      return base;
    }
    case 'month_bundle':
      return `Paga ${promotion.bundlePaidMonths ?? 0} meses y lleva ${
        (promotion.bundlePaidMonths ?? 0) + (promotion.bundleFreeMonths ?? 0)
      }`;
    default:
      return price ? formatPrice(price, currency) : 'Promoción';
  }
}

/** Precio con descuento cuando la promoción afecta directamente el monto. */
export function getPromotionPrice(promotion: PanelPromotion, price: number): number {
  switch (promotion.kind) {
    case 'fixed_discount':
      return Math.max(0, price - (promotion.discountAmount ?? 0));
    case 'percent_discount':
      return Math.max(0, Math.round(price * (1 - (promotion.discountPercent ?? 0) / 100)));
    default:
      return price;
  }
}

export function getBestPromotionForPrice(
  promotions: PanelPromotion[],
  price: number
): PanelPromotion | undefined {
  const discounted = promotions.filter(
    (promotion) =>
      promotion.kind === 'fixed_discount' || promotion.kind === 'percent_discount'
  );
  if (discounted.length === 0) return promotions[0];
  return discounted.reduce((best, current) =>
    getPromotionPrice(current, price) < getPromotionPrice(best, price) ? current : best
  );
}

export function createPromotion(input: Omit<PanelPromotion, 'id' | 'createdAt'>): PanelPromotion {
  const promotion: PanelPromotion = {
    ...input,
    id: createId('promo'),
    createdAt: new Date().toISOString(),
  };
  mutateStore((data) => ({ ...data, promotions: [promotion, ...data.promotions] }));
  return promotion;
}

export function updatePromotion(promotionId: string, patch: Partial<Omit<PanelPromotion, 'id' | 'createdAt'>>): void {
  mutateStore((data) => ({
    ...data,
    promotions: data.promotions.map((promotion) =>
      promotion.id === promotionId ? { ...promotion, ...patch } : promotion
    ),
  }));
}

export function deletePromotion(promotionId: string): void {
  mutateStore((data) => ({
    ...data,
    promotions: data.promotions.filter((promotion) => promotion.id !== promotionId),
  }));
}

// ============================================
// HOOKS
// ============================================

export function useAdminStore() {
  // Se inicia con el seed para que el primer render coincida entre servidor y
  // cliente; el efecto sincroniza después los datos guardados en el navegador.
  const [data, setData] = useState<AdminStoreData>(() => createSeedData());

  useEffect(() => {
    const sync = () => setData(readAdminStore());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const activeBusiness = useMemo(() => getActiveBusiness(data), [data]);

  return {
    data,
    businesses: data.businesses,
    websites: data.websites,
    prices: data.prices,
    promotions: data.promotions,
    activeBusiness,
  };
}

export function usePromotions() {
  const { promotions } = useAdminStore();
  const create = useCallback((input: Omit<PanelPromotion, 'id' | 'createdAt'>) => createPromotion(input), []);
  const update = useCallback(
    (id: string, patch: Partial<Omit<PanelPromotion, 'id' | 'createdAt'>>) => updatePromotion(id, patch),
    []
  );
  const toggle = useCallback((id: string, active: boolean) => updatePromotion(id, { active }), []);
  const remove = useCallback((id: string) => deletePromotion(id), []);
  return { promotions, create, update, toggle, remove };
}

export function usePanelPrices() {
  const { prices } = useAdminStore();
  const setPrice = useCallback((panelId: string, patch: Partial<Omit<PanelPrice, 'panelId'>>) => {
    setPanelPrice(panelId, patch);
  }, []);
  return { prices, setPrice };
}

export function useBusinesses() {
  const { businesses } = useAdminStore();
  const create = useCallback((input: NewBusinessInput) => createBusiness(input), []);
  const update = useCallback((id: string, patch: BusinessPatch) => updateBusiness(id, patch), []);
  const remove = useCallback((id: string) => deleteBusiness(id), []);
  const pay = useCallback((id: string) => registerPayment(id), []);
  return { businesses, create, update, remove, pay };
}
