/**
 * Work2Job - Landing Panel Payments
 * Página de pagos del panel, basada en la plantilla compartida.
 */

'use client';

import { useDemoLandingBusiness } from '@/core/demo/landing-demo';
import { getBusinessPanelConfig } from '@/core/panels/panel-template';
import { PanelPaymentsPage } from '@/components/panels/PanelPaymentsPage';

const panelConfig = getBusinessPanelConfig('landing');

export default function LandingPaymentsPage() {
  const { business } = useDemoLandingBusiness();
  return <PanelPaymentsPage config={panelConfig} business={business} />;
}
