/**
 * Work2Job - Site Builder Images
 *
 * Sube imágenes del constructor a Firebase Storage y elimina las que dejan
 * de usarse (por reemplazo o por borrar una sección). Solo toca URLs que
 * pertenecen a la ruta gestionada del builder; nunca borra enlaces externos
 * ni imágenes de la biblioteca local (data URLs).
 */

import { deleteObject, getDownloadURL, ref, uploadString } from 'firebase/storage';
import { firebaseClient } from '@/firebase/config/firebase';
import type {
  BuilderImageRef,
  BuilderImageUploadInput,
  BuilderImageUploadResult,
  BuilderSaveResult,
  SiteBuilderState,
} from './types';

export const BUILDER_IMAGE_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

// ============================================
// RECOLECCIÓN DE IMÁGENES DEL ESTADO
// ============================================

export function collectBuilderImageRefs(state: SiteBuilderState | null | undefined): BuilderImageRef[] {
  if (!state) return [];

  const refs: BuilderImageRef[] = [];

  if (state.nav?.logo) {
    refs.push({ slot: 'nav.logo', url: state.nav.logo });
  }
  if (state.hero?.img) {
    refs.push({ slot: 'hero.img', url: state.hero.img });
  }

  for (const section of state.sections ?? []) {
    if (section.img) {
      refs.push({ slot: `sections.${section.id}.img`, url: section.img, sectionId: section.id });
    }
    (section.items ?? []).forEach((item, index) => {
      if (item.img) {
        refs.push({
          slot: `sections.${section.id}.items.${index}.img`,
          url: item.img,
          sectionId: section.id,
        });
      }
    });
    (section.imgs ?? []).forEach((url, index) => {
      if (url) {
        refs.push({
          slot: `sections.${section.id}.imgs.${index}`,
          url,
          sectionId: section.id,
        });
      }
    });
  }

  return refs;
}

export function collectBuilderImageUrls(state: SiteBuilderState | null | undefined): Set<string> {
  return new Set(collectBuilderImageRefs(state).map((image) => image.url));
}

export function diffBuilderImages(
  previous: SiteBuilderState | null | undefined,
  next: SiteBuilderState | null | undefined
): { added: BuilderImageRef[]; removed: BuilderImageRef[] } {
  const previousRefs = collectBuilderImageRefs(previous);
  const nextRefs = collectBuilderImageRefs(next);
  const previousUrls = new Set(previousRefs.map((image) => image.url));
  const nextUrls = new Set(nextRefs.map((image) => image.url));

  return {
    added: nextRefs.filter((image) => !previousUrls.has(image.url)),
    removed: previousRefs.filter((image) => !nextUrls.has(image.url)),
  };
}

// ============================================
// RUTAS DE STORAGE
// ============================================

export function getBuilderImageFolder(tenantId: string, siteId: string): string {
  return `tenants/${tenantId}/siteBuilders/${siteId}/images`;
}

export function buildBuilderImagePath(input: {
  tenantId: string;
  siteId: string;
  slot: string;
  contentType?: string;
  fileName?: string;
}): string {
  const extension = resolveExtension(input.contentType, input.fileName);
  const safeSlot = input.slot
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'image';
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return `${getBuilderImageFolder(input.tenantId, input.siteId)}/${safeSlot}/${unique}.${extension}`;
}

function resolveExtension(contentType?: string, fileName?: string): string {
  const byType: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/svg+xml': 'svg',
    'image/avif': 'avif',
  };

  if (contentType && byType[contentType.toLowerCase()]) {
    return byType[contentType.toLowerCase()];
  }

  const match = /\.([a-z0-9]{2,5})$/i.exec(fileName ?? '');
  if (match) return match[1].toLowerCase();

  return 'jpg';
}

/**
 * Extrae la ruta interna de una URL de Firebase Storage (download URL o gs://).
 * Devuelve null para cualquier URL externa.
 */
export function getStoragePathFromUrl(url: string): string | null {
  if (!url) return null;

  if (url.startsWith('gs://')) {
    const withoutScheme = url.slice('gs://'.length);
    const slash = withoutScheme.indexOf('/');
    return slash === -1 ? null : withoutScheme.slice(slash + 1);
  }

  try {
    const parsed = new URL(url);
    const marker = '/o/';
    const index = parsed.pathname.indexOf(marker);
    if (index === -1) return null;
    return decodeURIComponent(parsed.pathname.slice(index + marker.length));
  } catch {
    return null;
  }
}

export function isBuilderImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const path = getStoragePathFromUrl(url);
  return !!path && path.startsWith('tenants/') && path.includes('/siteBuilders/');
}

export function isExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  return /^https?:\/\//i.test(url) || url.startsWith('gs://');
}

export function isDataUrl(url: string | null | undefined): boolean {
  return !!url && url.startsWith('data:');
}

// ============================================
// SUBIDA / BORRADO
// ============================================

export async function uploadBuilderImage(
  input: BuilderImageUploadInput
): Promise<BuilderImageUploadResult> {
  if (!input.tenantId || !input.siteId) {
    throw new Error('Falta tenantId o siteId para subir la imagen');
  }
  if (!isDataUrl(input.dataUrl)) {
    throw new Error('La imagen debe enviarse como data URL');
  }

  // data URL en base64: 4/3 del tamaño binario aproximado.
  const approximateBytes = Math.floor((input.dataUrl.length * 3) / 4);
  if (approximateBytes > BUILDER_IMAGE_MAX_BYTES) {
    throw new Error('La imagen supera el límite de 10 MB');
  }

  const path = buildBuilderImagePath(input);
  const storageRef = ref(firebaseClient.storage(), path);

  await uploadString(storageRef, input.dataUrl, 'data_url', {
    contentType: input.contentType || 'image/jpeg',
    cacheControl: 'public,max-age=31536000,immutable',
  });

  return {
    url: await getDownloadURL(storageRef),
    path,
  };
}

export async function deleteBuilderImageByUrl(url: string): Promise<boolean> {
  if (!isBuilderImageUrl(url)) return false;

  const path = getStoragePathFromUrl(url);
  if (!path) return false;

  try {
    await deleteObject(ref(firebaseClient.storage(), path));
    return true;
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === 'storage/object-not-found') return false;
    throw error;
  }
}

/**
 * Elimina todas las imágenes gestionadas que ya no están en el estado nuevo.
 * Las URLs externas y los data URLs se ignoran.
 */
export async function deleteRemovedBuilderImages(
  previous: SiteBuilderState | null | undefined,
  next: SiteBuilderState | null | undefined
): Promise<BuilderSaveResult> {
  const { removed } = diffBuilderImages(previous, next);
  const deletedImages: string[] = [];
  const failedDeletes: string[] = [];

  await Promise.all(
    removed.map(async (image) => {
      if (!isBuilderImageUrl(image.url)) return;
      try {
        const deleted = await deleteBuilderImageByUrl(image.url);
        if (deleted) deletedImages.push(image.url);
      } catch {
        failedDeletes.push(image.url);
      }
    })
  );

  return { deletedImages, failedDeletes };
}
