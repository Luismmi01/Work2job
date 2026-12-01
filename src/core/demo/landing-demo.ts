/**
 * Work2Job - Landing Demo Store
 * Datos de ejemplo del panel Landing. Se guardan en el navegador para que
 * el panel funcione como demostración sin requerir autenticación.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';

export interface DemoLandingBusiness {
  name: string;
  tagline: string;
  logo?: string;
  status: 'active' | 'pending_setup';
  billingCycle: 'monthly' | 'yearly';
  websiteUrl?: string;
}

export const DEMO_LANDING_BUSINESS: DemoLandingBusiness = {
  name: 'Café La Esquina',
  tagline: 'Café de especialidad y panadería artesanal, hecho con amor.',
  logo: undefined,
  status: 'active',
  billingCycle: 'monthly',
  websiteUrl: 'https://cafelaesquina.work2job.com',
};

const STORAGE_KEY = 'w2j.demo.landing-business.v1';
const CHANGE_EVENT = 'w2j:demo-landing-change';

export function readDemoLandingBusiness(): DemoLandingBusiness {
  if (typeof window === 'undefined') return DEMO_LANDING_BUSINESS;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEMO_LANDING_BUSINESS;
    return { ...DEMO_LANDING_BUSINESS, ...(JSON.parse(raw) as Partial<DemoLandingBusiness>) };
  } catch {
    return DEMO_LANDING_BUSINESS;
  }
}

export function writeDemoLandingBusiness(patch: Partial<DemoLandingBusiness>): void {
  if (typeof window === 'undefined') return;

  const next = { ...readDemoLandingBusiness(), ...patch };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // El logo puede exceder el espacio disponible; la UI mostrará el error.
    throw new Error('No hay espacio suficiente para guardar los datos de demostración.');
  }
}

export function resetDemoLandingBusiness(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
}

export function useDemoLandingBusiness() {
  const [business, setBusiness] = useState<DemoLandingBusiness>(DEMO_LANDING_BUSINESS);

  useEffect(() => {
    const sync = () => setBusiness(readDemoLandingBusiness());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const update = useCallback((patch: Partial<DemoLandingBusiness>) => {
    writeDemoLandingBusiness(patch);
    setBusiness(readDemoLandingBusiness());
  }, []);

  const reset = useCallback(() => {
    resetDemoLandingBusiness();
    setBusiness(readDemoLandingBusiness());
  }, []);

  return { business, update, reset };
}
