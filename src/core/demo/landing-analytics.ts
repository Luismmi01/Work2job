/**
 * Work2Job - Landing Analytics (Demo)
 * Analítica simple de visitas a la página del negocio.
 * Persistencia local para la versión de demostración.
 */

'use client';

import { useCallback, useEffect, useState } from 'react';
import { demoNow } from './demo-clock';

export interface VisitDay {
  date: string;
  visits: number;
}

type VisitMap = Record<string, number>;

const STORAGE_KEY = 'w2j.demo.landing-visits.v1';
const CHANGE_EVENT = 'w2j:landing-analytics-change';
const WINDOW_DAYS = 30;

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function seedVisitsFor(date: Date): number {
  const seed =
    date.getFullYear() * 372 + (date.getMonth() + 1) * 31 + date.getDate();
  const base = 18 + (seed % 30);
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  return base + (isWeekend ? 12 : 0);
}

function buildSeedMap(reference = demoNow()): VisitMap {
  const map: VisitMap = {};
  for (let i = WINDOW_DAYS - 1; i >= 0; i -= 1) {
    const day = addDays(reference, -i);
    map[dateKey(day)] = seedVisitsFor(day);
  }
  return map;
}

function readVisitMap(): VisitMap {
  const seed = buildSeedMap();
  if (typeof window === 'undefined') return seed;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw) as VisitMap;
    return { ...seed, ...parsed };
  } catch {
    return seed;
  }
}

function saveVisitMap(map: VisitMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // Si el almacenamiento falla, la UI mantiene los datos en memoria.
  }
}

function buildDays(map: VisitMap, reference = demoNow()): VisitDay[] {
  const days: VisitDay[] = [];
  for (let i = WINDOW_DAYS - 1; i >= 0; i -= 1) {
    const day = addDays(reference, -i);
    const key = dateKey(day);
    days.push({ date: key, visits: map[key] ?? 0 });
  }
  return days;
}

export function recordLandingVisit(): void {
  const map = readVisitMap();
  const today = dateKey(new Date());
  map[today] = (map[today] ?? 0) + 1;
  saveVisitMap(map);
}

export function resetLandingAnalytics(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // Sin almacenamiento no hay nada que reiniciar.
  }
}

export function useLandingAnalytics() {
  const [days, setDays] = useState<VisitDay[]>(() => buildDays(buildSeedMap()));

  useEffect(() => {
    const sync = () => setDays(buildDays(readVisitMap()));

    sync();
    window.addEventListener('storage', sync);
    window.addEventListener(CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener(CHANGE_EVENT, sync);
    };
  }, []);

  const recordVisit = useCallback(() => {
    recordLandingVisit();
    setDays(buildDays(readVisitMap()));
  }, []);

  const reset = useCallback(() => {
    resetLandingAnalytics();
    setDays(buildDays(readVisitMap()));
  }, []);

  const today = days.length > 0 ? days[days.length - 1].visits : 0;
  const last7 = days.slice(-7).reduce((total, day) => total + day.visits, 0);
  const last30 = days.reduce((total, day) => total + day.visits, 0);
  const max = Math.max(1, ...days.map((day) => day.visits));

  return {
    days,
    totals: { today, last7, last30 },
    max,
    recordVisit,
    reset,
  };
}
