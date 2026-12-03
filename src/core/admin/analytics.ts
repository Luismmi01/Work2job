/**
 * Work2Job - Analíticas del panel de administración
 *
 * Calcula métricas comerciales a partir del store local: ingresos, MRR,
 * negocios que han pagado, cobros por panel y pagos recientes.
 */

import { ADMIN_PANELS } from './panels';
import {
  getBillingState,
  type AdminStoreData,
  type BillingCycle,
  type ManagedBusiness,
  type PaymentRecord,
} from './business-store';

export interface RevenuePoint {
  key: string;
  label: string;
  revenue: number;
  payments: number;
}

export interface PanelRevenue {
  panelId: string;
  panelName: string;
  revenue: number;
  payments: number;
  businesses: number;
}

export interface RecentPayment extends PaymentRecord {
  businessName: string;
  businessEmail: string;
}

export interface AdminAnalytics {
  now: number;
  /** Ingreso recurrente mensual normalizado (anual / 12). */
  mrr: number;
  /** Ingreso recurrente anual normalizado. */
  arr: number;
  totalRevenue: number;
  revenueThisMonth: number;
  revenuePreviousMonth: number;
  /** Variación porcentual contra el mes anterior. */
  revenueGrowth: number;
  revenueLast30Days: number;
  paymentsCount: number;
  averageTicket: number;
  paidBusinesses: number;
  activatedBusinesses: number;
  /** Porcentaje de negocios activados que ya registraron al menos un pago. */
  payingRate: number;
  monthlyRevenue: RevenuePoint[];
  revenueByPanel: PanelRevenue[];
  billingStatus: { ok: number; warning: number; suspended: number };
  cycleCounts: Record<BillingCycle, number>;
  recentPayments: RecentPayment[];
  topBusinesses: Array<{ businessId: string; name: string; revenue: number; payments: number }>;
}

const MONTH_NAMES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function parseIso(value: string): number {
  const ms = new Date(value).getTime();
  return Number.isNaN(ms) ? 0 : ms;
}

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, '0')}`;
}

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

/** Normaliza el precio de un negocio a su equivalente mensual. */
export function monthlyEquivalent(business: ManagedBusiness): number {
  if (business.billing.cycle === 'yearly') return business.billing.price / 12;
  return business.billing.price;
}

export function buildAdminAnalytics(
  data: AdminStoreData,
  now: number = Date.now(),
  monthsBack = 6
): AdminAnalytics {
  const current = new Date(now);
  const currentMonthStart = startOfMonth(current).getTime();
  const previousMonthStart = addMonths(currentMonthStart, -1).getTime();

  const panelName = (panelId: string) =>
    ADMIN_PANELS.find((panel) => panel.id === panelId)?.name ?? panelId;

  const activated = data.businesses.filter(
    (business) => business.accountStatus === 'activated'
  );

  const billingStatus = { ok: 0, warning: 0, suspended: 0 };
  const cycleCounts: Record<BillingCycle, number> = { monthly: 0, yearly: 0 };
  activated.forEach((business) => {
    const state = getBillingState(business.billing, now);
    billingStatus[state.phase] += 1;
    cycleCounts[business.billing.cycle] += 1;
  });

  const mrr = activated.reduce((total, business) => {
    const state = getBillingState(business.billing, now);
    if (state.phase === 'suspended') return total;
    return total + monthlyEquivalent(business);
  }, 0);

  let totalRevenue = 0;
  let revenueThisMonth = 0;
  let revenuePreviousMonth = 0;
  let revenueLast30Days = 0;
  const paidBusinessIds = new Set<string>();
  const byMonth = new Map<string, { revenue: number; payments: number }>();
  const byPanel = new Map<string, { revenue: number; payments: number }>();
  const byBusiness = new Map<string, { revenue: number; payments: number }>();

  const monthlyRevenue: RevenuePoint[] = [];
  for (let offset = monthsBack - 1; offset >= 0; offset -= 1) {
    const monthDate = addMonths(currentMonthStart, -offset);
    monthlyRevenue.push({
      key: monthKey(monthDate),
      label: MONTH_NAMES[monthDate.getMonth()],
      revenue: 0,
      payments: 0,
    });
  }
  const monthIndex = new Map(monthlyRevenue.map((point, index) => [point.key, index]));

  data.payments.forEach((payment) => {
    const paidMs = parseIso(payment.paidAt);
    totalRevenue += payment.amount;
    if (paidMs >= currentMonthStart) revenueThisMonth += payment.amount;
    if (paidMs >= previousMonthStart && paidMs < currentMonthStart) {
      revenuePreviousMonth += payment.amount;
    }
    if (paidMs >= now - 30 * 24 * 60 * 60 * 1000) revenueLast30Days += payment.amount;
    paidBusinessIds.add(payment.businessId);

    const key = monthKey(new Date(paidMs));
    const monthEntry = byMonth.get(key) ?? { revenue: 0, payments: 0 };
    monthEntry.revenue += payment.amount;
    monthEntry.payments += 1;
    byMonth.set(key, monthEntry);
    const pointIndex = monthIndex.get(key);
    if (pointIndex !== undefined) {
      monthlyRevenue[pointIndex].revenue += payment.amount;
      monthlyRevenue[pointIndex].payments += 1;
    }

    const panelEntry = byPanel.get(payment.panelId) ?? { revenue: 0, payments: 0 };
    panelEntry.revenue += payment.amount;
    panelEntry.payments += 1;
    byPanel.set(payment.panelId, panelEntry);

    const businessEntry = byBusiness.get(payment.businessId) ?? { revenue: 0, payments: 0 };
    businessEntry.revenue += payment.amount;
    businessEntry.payments += 1;
    byBusiness.set(payment.businessId, businessEntry);
  });

  const businessesById = new Map(data.businesses.map((business) => [business.id, business]));
  const businessName = (business?: ManagedBusiness) =>
    business?.branding.name || business?.email || 'Negocio';

  const revenueByPanel: PanelRevenue[] = Array.from(byPanel.entries())
    .map(([panelId, entry]) => ({
      panelId,
      panelName: panelName(panelId),
      revenue: entry.revenue,
      payments: entry.payments,
      businesses: data.businesses.filter((business) => business.panelId === panelId).length,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Si un panel tiene negocios pero aún no pagos, también se muestra.
  ADMIN_PANELS.forEach((panel) => {
    if (revenueByPanel.some((item) => item.panelId === panel.id)) return;
    const count = data.businesses.filter((business) => business.panelId === panel.id).length;
    if (count === 0) return;
    revenueByPanel.push({
      panelId: panel.id,
      panelName: panel.name,
      revenue: 0,
      payments: 0,
      businesses: count,
    });
  });

  const recentPayments: RecentPayment[] = [...data.payments]
    .sort((a, b) => parseIso(b.paidAt) - parseIso(a.paidAt))
    .slice(0, 8)
    .map((payment) => {
      const business = businessesById.get(payment.businessId);
      return {
        ...payment,
        businessName: businessName(business),
        businessEmail: business?.email ?? '',
      };
    });

  const topBusinesses = Array.from(byBusiness.entries())
    .map(([businessId, entry]) => ({
      businessId,
      name: businessName(businessesById.get(businessId)),
      revenue: entry.revenue,
      payments: entry.payments,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const revenueGrowth =
    revenuePreviousMonth > 0
      ? ((revenueThisMonth - revenuePreviousMonth) / revenuePreviousMonth) * 100
      : revenueThisMonth > 0
        ? 100
        : 0;

  return {
    now,
    mrr: Math.round(mrr),
    arr: Math.round(mrr * 12),
    totalRevenue: Math.round(totalRevenue),
    revenueThisMonth: Math.round(revenueThisMonth),
    revenuePreviousMonth: Math.round(revenuePreviousMonth),
    revenueGrowth: Math.round(revenueGrowth),
    revenueLast30Days: Math.round(revenueLast30Days),
    paymentsCount: data.payments.length,
    averageTicket: data.payments.length
      ? Math.round(totalRevenue / data.payments.length)
      : 0,
    paidBusinesses: paidBusinessIds.size,
    activatedBusinesses: activated.length,
    payingRate: activated.length
      ? Math.round((paidBusinessIds.size / activated.length) * 100)
      : 0,
    monthlyRevenue,
    revenueByPanel,
    billingStatus,
    cycleCounts,
    recentPayments,
    topBusinesses,
  };
}
