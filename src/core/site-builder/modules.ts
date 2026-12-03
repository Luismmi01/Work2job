/**
 * Work2Job - Site Builder Module Registry
 *
 * Todos los paneles comparten los módulos base. Cada panel puede registrar
 * módulos exclusivos sin duplicar el constructor ni tocar a los demás.
 */

export interface BuilderModuleLayout {
  id: string;
  label: string;
}

export interface BuilderModuleDefinition {
  id: string;
  label: string;
  description: string;
  layouts: BuilderModuleLayout[];
  /** Si se define, el módulo solo está disponible en esos paneles. */
  exclusiveTo?: string[];
}

export interface BuilderPanelDefinition {
  id: string;
  label: string;
  description: string;
}

// ============================================
// MÓDULOS BASE (todos los paneles)
// ============================================

export const BASE_BUILDER_MODULES: BuilderModuleDefinition[] = [
  {
    id: 'text',
    label: 'Texto',
    description: 'Bloque de texto libre con formato.',
    layouts: [
      { id: 'simple', label: 'Simple' },
      { id: 'centered', label: 'Centrado' },
      { id: 'twocol', label: 'Dos columnas' },
    ],
  },
  {
    id: 'imagetext',
    label: 'Imagen y texto',
    description: 'Imagen acompañada de título, texto y botón opcional.',
    layouts: [
      { id: 'left', label: 'Imagen a la izquierda' },
      { id: 'right', label: 'Imagen a la derecha' },
      { id: 'stack', label: 'Imagen arriba' },
    ],
  },
  {
    id: 'columns',
    label: 'Columnas',
    description: 'Servicios, productos o puntos clave en columnas.',
    layouts: [
      { id: 'cards', label: 'Tarjetas' },
      { id: 'plain', label: 'Sin tarjeta' },
      { id: 'round', label: 'Imagen circular' },
    ],
  },
  {
    id: 'gallery',
    label: 'Galería',
    description: 'Cuadrícula de imágenes del negocio.',
    layouts: [
      { id: 'g3', label: 'Cuadrícula' },
      { id: 'mos', label: 'Mosaico' },
      { id: 'wide', label: 'Panorámica' },
    ],
  },
  {
    id: 'reviews',
    label: 'Reseñas',
    description: 'Opiniones de clientes con estrellas.',
    layouts: [
      { id: 'cards', label: 'Tarjetas' },
      { id: 'quote', label: 'Cita destacada' },
      { id: 'list', label: 'Lista' },
    ],
  },
  {
    id: 'social',
    label: 'Redes sociales',
    description: 'Enlaces a redes y WhatsApp.',
    layouts: [
      { id: 'buttons', label: 'Botones con nombre' },
      { id: 'icons', label: 'Solo iconos' },
    ],
  },
  {
    id: 'cta',
    label: 'Llamado a la acción',
    description: 'Bloque final para contactar o convertir.',
    layouts: [
      { id: 'accent', label: 'Color de acento' },
      { id: 'dark', label: 'Oscuro' },
      { id: 'light', label: 'Claro' },
    ],
  },
];

// ============================================
// MÓDULOS EXCLUSIVOS POR PANEL
// ============================================

/**
 * Aquí se irán registrando los módulos propios de cada panel.
 * Ejemplo futuro:
 *
 *   restaurante: [
 *     { id: 'menu', label: 'Menú', description: '...', layouts: [...], exclusiveTo: ['restaurante'] }
 *   ]
 */
export const PANEL_EXCLUSIVE_MODULES: Record<string, BuilderModuleDefinition[]> = {
  landing: [],
};

/**
 * Catálogo de paneles conocidos. Si llega un panel no listado, se usa una
 * definición genérica y únicamente los módulos base.
 */
export const BUILDER_PANELS: Record<string, BuilderPanelDefinition> = {
  landing: {
    id: 'landing',
    label: 'Panel Landing',
    description: 'Sitio de presencia web con módulos base.',
  },
};

export const DEFAULT_BUILDER_PANEL_ID = 'landing';

// ============================================
// HELPERS
// ============================================

export function normalizePanelId(panelId?: string | null): string {
  const id = (panelId ?? '').trim().toLowerCase();
  return id || DEFAULT_BUILDER_PANEL_ID;
}

export function getBuilderPanel(panelId?: string | null): BuilderPanelDefinition {
  const id = normalizePanelId(panelId);
  return (
    BUILDER_PANELS[id] ?? {
      id,
      label: 'Panel',
      description: 'Panel personalizado con módulos base.',
    }
  );
}

export function getPanelBuilderModules(panelId?: string | null): BuilderModuleDefinition[] {
  const id = normalizePanelId(panelId);
  const exclusive = (PANEL_EXCLUSIVE_MODULES[id] ?? []).filter(
    (module) => !module.exclusiveTo || module.exclusiveTo.includes(id)
  );
  return [...BASE_BUILDER_MODULES, ...exclusive];
}

export interface PanelModuleContext {
  panelId: string;
  panel: BuilderPanelDefinition;
  moduleIds: string[];
  baseModuleIds: string[];
  exclusiveModuleIds: string[];
  modules: BuilderModuleDefinition[];
}

export function getPanelModuleContext(panelId?: string | null): PanelModuleContext {
  const id = normalizePanelId(panelId);
  const modules = getPanelBuilderModules(id);
  const baseIds = new Set(BASE_BUILDER_MODULES.map((module) => module.id));
  const exclusive = modules.filter((module) => !baseIds.has(module.id));

  return {
    panelId: id,
    panel: getBuilderPanel(id),
    moduleIds: modules.map((module) => module.id),
    baseModuleIds: BASE_BUILDER_MODULES.map((module) => module.id),
    exclusiveModuleIds: exclusive.map((module) => module.id),
    modules,
  };
}

export function isBuilderModuleEnabled(panelId: string | null | undefined, moduleId: string): boolean {
  return getPanelBuilderModules(panelId).some((module) => module.id === moduleId);
}
