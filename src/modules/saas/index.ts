/**
 * Work2Job - SaaS Modules Index
 * Exportaciones centralizadas de todos los módulos por giro
 */

// Base module
export * from './plantilla-base';

// Módulos por giro
export * from './restaurante';

// Módulo ligero solo página web (landing)
export * from './landing-page';

// Placeholder exports para futuros módulos
// export * from './gimnasio';
// export * from './clinica';
// export * from './salon_belleza';
// export * from './hotel';
// export * from './inmobiliaria';
// export * from './agencia_viajes';
// export * from './automotriz';
// export * from './educacion';
// export * from './ecommerce';
// export * from './servicios_profesionales';
// export * from './constructora';
// export * from './logistica';

// ============================================
// MODULE REGISTRY
// ============================================

import { getRegisteredGiross, createModule, registerModule } from './plantilla-base';
import type { GiroType, SaasModule } from '@/types';

// Re-exportar funciones de registry
export { getRegisteredGiross, createModule, registerModule };

// Helper para obtener definición de módulo para registry
export function getModuleDefinition(giro: GiroType): SaasModule | null {
  switch (giro) {
    case 'restaurante':
      // Importación dinámica para evitar circular dependencies
      return require('./restaurante').restauranteModuleDefinition;
    // case 'gimnasio':
    //   return require('./gimnasio').gimnasioModuleDefinition;
    default:
      return null;
  }
}

// Lista de giros soportados (para validación)
export const SUPPORTED_GIROS: GiroType[] = [
  'restaurante',
  'gimnasio',
  'clinica',
  'salon_belleza',
  'hotel',
  'inmobiliaria',
  'agencia_viajes',
  'automotriz',
  'educacion',
  'ecommerce',
  'servicios_profesionales',
  'constructora',
  'logistica',
];

// Metadatos de giros para UI
export const GIRO_METADATA: Record<GiroType, { name: string; description: string; icon: string; color: string }> = {
  restaurante: { name: 'Restaurante', description: 'Menú, pedidos, mesas, reservas, cocina', icon: '🍽️', color: '#ef4444' },
  gimnasio: { name: 'Gimnasio', description: 'Membresías, clases, reservas, acceso', icon: '💪', color: '#f59e0b' },
  clinica: { name: 'Clínica', description: 'Historia clínica, citas, recetas, telemedicina', icon: '🏥', color: '#10b981' },
  salon_belleza: { name: 'Salón de Belleza', description: 'Citas, servicios, fidelización, POS', icon: '💇', color: '#ec4899' },
  spa: { name: 'Spa', description: 'Tratamientos, reservas, membresías, inventario', icon: '🧖', color: '#8b5cf6' },
  hotel: { name: 'Hotel', description: 'Reservas, habitaciones, housekeeping, POS', icon: '🏨', color: '#06b6d4' },
  agencia_viajes: { name: 'Agencia de Viajes', description: 'Paquetes, reservas, itinerarios, CRM', icon: '✈️', color: '#14b8a6' },
  inmobiliaria: { name: 'Inmobiliaria', description: 'Propiedades, CRM, visitas, contratos', icon: '🏠', color: '#f97316' },
  automotriz: { name: 'Automotriz', description: 'Inventario, citas, talleres, CRM', icon: '🚗', color: '#6366f1' },
  educacion: { name: 'Educación', description: 'Cursos, inscripciones, pagos, certificados', icon: '🎓', color: '#84cc16' },
  ecommerce: { name: 'E-commerce', description: 'Productos, carrito, pagos, envíos', icon: '🛒', color: '#6366f1' },
  servicios_profesionales: { name: 'Servicios Profesionales', description: 'Proyectos, horas, facturación, clientes', icon: '💼', color: '#0ea5e9' },
  constructora: { name: 'Constructora', description: 'Obras, presupuestos, materiales, avances', icon: '🏗️', color: '#a855f7' },
  logistica: { name: 'Logística', description: 'Rutas, envíos, tracking, flota', icon: '📦', color: '#f43f5e' },
  plantilla_base: { name: 'Plantilla Base', description: 'Módulo genérico base', icon: '📄', color: '#64748b' },
};

export default {
  getRegisteredGiross,
  createModule,
  registerModule,
  getModuleDefinition,
  SUPPORTED_GIROS,
  GIRO_METADATA,
};