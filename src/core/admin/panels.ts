/**
 * Work2Job - Admin Panels Registry
 * Lista central de paneles disponibles para entrar desde el panel de administración.
 *
 * La lista se deriva de BUSINESS_PANEL_CONFIGS: al registrar un giro/panel nuevo
 * en core/panels/panel-template.ts aparece automáticamente aquí, en el alta de
 * negocios y en la configuración de precios.
 */

import type { LucideIcon } from 'lucide-react';
import { BUSINESS_PANEL_CONFIGS } from '@/core/panels/panel-template';

export type AdminPanelStatus = 'active' | 'coming_soon' | 'inactive';

export interface AdminPanelEntry {
  id: string;
  name: string;
  description: string;
  href: string;
  icon: LucideIcon;
  defaultStatus: AdminPanelStatus;
  audience: string;
  moduleId: string;
}

export const ADMIN_PANELS: AdminPanelEntry[] = Object.values(BUSINESS_PANEL_CONFIGS).map(
  (config) => ({
    id: config.id,
    name: config.name,
    description: config.description,
    href: config.routes.home,
    icon: config.admin.icon,
    defaultStatus: config.admin.defaultStatus,
    audience: config.admin.audience,
    moduleId: config.admin.moduleId,
  })
);

export function getAdminPanel(id: string): AdminPanelEntry | undefined {
  return ADMIN_PANELS.find((panel) => panel.id === id);
}

export const PANEL_STATUS_LABELS: Record<AdminPanelStatus, string> = {
  active: 'Activo',
  coming_soon: 'Próximamente',
  inactive: 'Oculto',
};
