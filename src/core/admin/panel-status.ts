/**
 * Work2Job - Panel Status Store
 * Estado de los paneles administrado desde /admin/paneles.
 * Persistencia local para la versión de demostración (sin autenticación).
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { ADMIN_PANELS, type AdminPanelStatus } from './panels';

export type PanelStatusMap = Record<string, AdminPanelStatus>;

const STORAGE_KEY = 'w2j.panel-statuses.v1';
const CHANGE_EVENT = 'w2j:panel-status-change';

export function getDefaultPanelStatuses(): PanelStatusMap {
  return ADMIN_PANELS.reduce<PanelStatusMap>((acc, panel) => {
    acc[panel.id] = panel.defaultStatus;
    return acc;
  }, {});
}

export function readPanelStatuses(): PanelStatusMap {
  const defaults = getDefaultPanelStatuses();
  if (typeof window === 'undefined') return defaults;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as PanelStatusMap;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

export function writePanelStatus(panelId: string, status: AdminPanelStatus): void {
  if (typeof window === 'undefined') return;

  const next = { ...readPanelStatuses(), [panelId]: status };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // Si el almacenamiento no está disponible, no interrumpimos la UI.
  }
}

export function usePanelStatuses() {
  const [statuses, setStatuses] = useState<PanelStatusMap>(getDefaultPanelStatuses);

  useEffect(() => {
    const sync = () => setStatuses(readPanelStatuses());

    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const setStatus = useCallback((panelId: string, status: AdminPanelStatus) => {
    writePanelStatus(panelId, status);
    setStatuses(readPanelStatuses());
  }, []);

  return { statuses, setStatus };
}
