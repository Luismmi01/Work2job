/**
 * Work2Job - Landing Demo Store
 * Puente entre el panel Landing y el registro de negocios del admin.
 * El negocio "activo" es el que se muestra en /landing-panel; el admin puede
 * cambiar cuál está activo desde /admin/negocios.
 */

'use client';

import { useCallback, useMemo } from 'react';
import {
  BILLING_GRACE_DAYS,
  getBillingState,
  resetAdminStore,
  updateBusiness,
  updateBusinessDomain,
  useAdminStore,
  WORK2JOB_WEBSITE,
  type BillingCycle,
  type BillingState,
  type BusinessAccountStatus,
  type ManagedBusiness,
} from '@/core/admin/business-store';
import type { BusinessDomainConfig } from '@/core/domains/domain-config';

export { BILLING_GRACE_DAYS, WORK2JOB_WEBSITE };
export type { BillingState };

export interface DemoLandingBusiness {
  id: string;
  email: string;
  panelId: string;
  name: string;
  tagline: string;
  logo?: string;
  phone?: string;
  address?: string;
  status: 'active' | 'pending_setup';
  accountStatus: BusinessAccountStatus;
  billingCycle: BillingCycle;
  websiteUrl?: string;
  price: number;
  cutoffDate: string;
  lastPaymentAt?: string;
  billingState: BillingState;
  domain: BusinessDomainConfig;
}

function mapBusiness(business: ManagedBusiness): DemoLandingBusiness {
  return {
    id: business.id,
    email: business.email,
    panelId: business.panelId,
    name: business.branding.name,
    tagline: business.branding.tagline,
    logo: business.branding.logo,
    phone: business.branding.phone,
    address: business.branding.address,
    status: business.status,
    accountStatus: business.accountStatus,
    billingCycle: business.billing.cycle,
    websiteUrl: business.branding.websiteUrl,
    price: business.billing.price,
    cutoffDate: business.billing.cutoffDate,
    lastPaymentAt: business.billing.lastPaymentAt,
    billingState: getBillingState(business.billing),
    domain: business.domain,
  };
}

const EMPTY_BUSINESS: DemoLandingBusiness = {
  id: '',
  email: '',
  panelId: 'landing',
  name: 'Tu negocio',
  tagline: '',
  status: 'pending_setup',
  accountStatus: 'invited',
  billingCycle: 'monthly',
  price: 0,
  cutoffDate: '',
  billingState: {
    phase: 'ok',
    cutoffDate: '',
    suspensionDate: '',
    daysUntilCutoff: 0,
    daysUntilSuspension: 0,
  },
  domain: {
    hostname: '',
    status: 'not_configured',
    verificationToken: '',
    dnsRecords: [],
  },
};

export function useDemoLandingBusiness() {
  const { activeBusiness } = useAdminStore();

  const business = useMemo(
    () => (activeBusiness ? mapBusiness(activeBusiness) : EMPTY_BUSINESS),
    [activeBusiness]
  );

  const update = useCallback(
    (patch: Partial<DemoLandingBusiness>) => {
      if (!activeBusiness) return;
      updateBusiness(activeBusiness.id, {
        status: patch.status,
        accountStatus: patch.accountStatus,
        branding: {
          name: patch.name,
          tagline: patch.tagline,
          logo: patch.logo,
          phone: patch.phone,
          address: patch.address,
          websiteUrl: patch.websiteUrl,
        },
        billing: {
          ...(patch.billingCycle ? { cycle: patch.billingCycle } : {}),
          ...(typeof patch.price === 'number' ? { price: patch.price } : {}),
          ...(patch.cutoffDate ? { cutoffDate: patch.cutoffDate } : {}),
        },
        ...(patch.domain ? { domain: patch.domain } : {}),
      });
    },
    [activeBusiness]
  );

  const updateDomain = useCallback(
    (domain: BusinessDomainConfig) => {
      if (!activeBusiness) return;
      updateBusinessDomain(activeBusiness.id, domain);
    },
    [activeBusiness]
  );

  const reset = useCallback(() => {
    resetAdminStore();
  }, []);

  return { business, update, updateDomain, reset };
}
