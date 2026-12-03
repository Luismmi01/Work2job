/**
 * Work2Job - Reloj de demostración
 *
 * Los datos de ejemplo se generan con una fecha fija de build para que el HTML
 * del servidor y el primer render del cliente coincidan (sin errores de
 * hidratación). Después de montar, los stores pueden usar la fecha real.
 */

const FALLBACK_BUILD_TIME = '2026-12-03T12:00:00.000Z';

function resolveBuildTime(): string {
  const raw = process.env.NEXT_PUBLIC_BUILD_TIME;
  if (raw && !Number.isNaN(new Date(raw).getTime())) return raw;
  return FALLBACK_BUILD_TIME;
}

export const DEMO_NOW_ISO = resolveBuildTime();

/**
 * Devuelve el mediodía local de la fecha de build. Usar mediodía (y no el
 * instante UTC exacto) evita que el día cambie según la zona horaria del
 * servidor o del navegador.
 */
export function demoNow(): Date {
  const datePart = DEMO_NOW_ISO.slice(0, 10);
  const [year, month, day] = datePart.split('-').map(Number);
  if (year && month && day) {
    return new Date(year, month - 1, day, 12, 0, 0, 0);
  }
  return new Date(DEMO_NOW_ISO);
}
