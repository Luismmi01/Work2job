/**
 * Work2Job - Admin Panels Registry
 * Lista central de paneles disponibles para entrar desde el panel de administración.
 * Agrega aquí cada nuevo panel cuando esté listo.
 */

import type { LucideIcon } from 'lucide-react';
import { Globe } from 'lucide-react';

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

export const ADMIN_PANELS: AdminPanelEntry[] = [
  {
    id: 'landing',
    name: 'Panel Landing',
    description: 'Logo, nombre, lema, suscripción y editor de página web.',
    href: '/landing-panel',
    icon: Globe,
    defaultStatus: 'active',
    audience: 'Negocios con solo presencia web',
    moduleId: 'landing-page',
  },
];

export function getAdminPanel(id: string): AdminPanelEntry | undefined {
  return ADMIN_PANELS.find((panel) => panel.id === id);
}

export const PANEL_STATUS_LABELS: Record<AdminPanelStatus, string> = {
  active: 'Activo',
  coming_soon: 'Próximamente',
  inactive: 'Oculto',
};
