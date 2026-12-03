/**
 * Work2Job - Landing Panel Layout
 * Usa la plantilla compartida de paneles de negocio.
 */

'use client';

import React, { ReactNode } from 'react';
import { BusinessPanelLayout } from '@/components/layout/BusinessPanelLayout';
import { useDemoLandingBusiness } from '@/core/demo/landing-demo';
import { getBusinessPanelConfig } from '@/core/panels/panel-template';

const panelConfig = getBusinessPanelConfig('landing');

export default function LandingPanelLayout({ children }: { children: ReactNode }) {
  const { business } = useDemoLandingBusiness();

  return (
    <BusinessPanelLayout config={panelConfig} business={business}>
      {children}
    </BusinessPanelLayout>
  );
}
