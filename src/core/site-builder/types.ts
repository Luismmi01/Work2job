/**
 * Work2Job - Site Builder Types
 * Modelo compartido entre el constructor visual (public/constructor.html)
 * y la capa de persistencia (Firestore + Storage).
 */

import type { Timestamp } from 'firebase/firestore';

// ============================================
// ESTADO DEL CONSTRUCTOR
// ============================================

export interface BuilderTheme {
  bg: string;
  alt: string;
  text: string;
  accent: string;
  font: string;
  head: string;
  radius: number;
  navbg: string;
  navfg: string;
}

export interface BuilderNav {
  brand: string;
  logo: string;
}

export interface BuilderHero {
  title: string;
  sub: string;
  btn: string;
  target: string;
  img: string;
  ov: number;
}

export type BuilderSectionBackground = 'default' | 'alt' | 'accent' | 'dark';

export interface BuilderSectionItem {
  img?: string;
  title?: string;
  text?: string;
  name?: string;
  role?: string;
  stars?: number;
}

export interface BuilderSectionLink {
  net: string;
  url: string;
}

export interface BuilderSection {
  id: string;
  /** Tipo de módulo (text, imagetext, columns, gallery, reviews, social, cta...). */
  type: string;
  name: string;
  layout: string;
  bg: BuilderSectionBackground;
  sb?: string;
  st?: string;
  title?: string;
  body?: string;
  btn?: string;
  img?: string;
  items?: BuilderSectionItem[];
  imgs?: string[];
  links?: BuilderSectionLink[];
}

export interface SiteBuilderState {
  template: string;
  theme: BuilderTheme;
  nav: BuilderNav;
  hero: BuilderHero;
  sections: BuilderSection[];
  sel?: string | null;
}

// ============================================
// DOCUMENTO PERSISTIDO
// ============================================

export const SITE_BUILDER_SCHEMA_VERSION = 1;

export interface SiteBuilderDocument {
  id: string;
  tenantId: string;
  siteId: string;
  businessId?: string;
  panelId: string;
  schemaVersion: number;
  enabledModules: string[];
  state: SiteBuilderState;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  updatedBy?: string;
}

// ============================================
// IMÁGENES
// ============================================

export interface BuilderImageRef {
  /** Ruta lógica dentro del estado: nav.logo, hero.img, sections.<id>.img... */
  slot: string;
  url: string;
  sectionId?: string;
}

export interface BuilderImageUploadInput {
  tenantId: string;
  siteId: string;
  slot: string;
  dataUrl: string;
  contentType: string;
  fileName?: string;
}

export interface BuilderImageUploadResult {
  url: string;
  path: string;
}

export interface BuilderSaveResult {
  deletedImages: string[];
  failedDeletes: string[];
}
