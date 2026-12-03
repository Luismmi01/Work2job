/**
 * Work2Job - Site Builder Repository
 *
 * Persistencia del constructor en Firestore:
 *   tenants/{tenantId}/siteBuilders/{siteId}
 *
 * Al guardar, las imágenes que estaban antes y ya no están en el estado nuevo
 * se eliminan de Storage (reemplazos, secciones borradas, etc.).
 */

import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { firebaseClient } from '@/firebase/config/firebase';
import {
  collectBuilderImageRefs,
  collectBuilderImageUrls,
  deleteBuilderImageByUrl,
  deleteRemovedBuilderImages,
  isBuilderImageUrl,
  isDataUrl,
} from './images';
import { getPanelModuleContext, normalizePanelId } from './modules';
import {
  SITE_BUILDER_SCHEMA_VERSION,
  type BuilderSaveResult,
  type SiteBuilderDocument,
  type SiteBuilderState,
} from './types';

/** Límite prudente para dejar margen al límite de 1 MB por documento de Firestore. */
export const SITE_BUILDER_MAX_STATE_BYTES = 900_000;

export function getSiteBuilderDocPath(tenantId: string, siteId: string): string {
  assertPathSegment(tenantId, 'tenantId');
  assertPathSegment(siteId, 'siteId');
  return `tenants/${tenantId}/siteBuilders/${siteId}`;
}

function assertPathSegment(value: string, name: string): void {
  if (!value || value.includes('/')) {
    throw new Error(`${name} inválido`);
  }
}

// ============================================
// LECTURA
// ============================================

export async function loadSiteBuilder(input: {
  tenantId: string;
  siteId: string;
}): Promise<SiteBuilderDocument | null> {
  const db = firebaseClient.db();
  const snapshot = await getDoc(doc(db, getSiteBuilderDocPath(input.tenantId, input.siteId)));

  if (!snapshot.exists()) return null;

  const data = snapshot.data() as Omit<SiteBuilderDocument, 'id'>;
  return {
    ...data,
    id: snapshot.id,
    tenantId: data.tenantId ?? input.tenantId,
    siteId: data.siteId ?? input.siteId,
    state: data.state as SiteBuilderState,
  };
}

// ============================================
// ESCRITURA
// ============================================

export async function saveSiteBuilder(input: {
  tenantId: string;
  siteId: string;
  panelId?: string | null;
  businessId?: string;
  state: SiteBuilderState;
  updatedBy?: string;
  /** Estado ya persistido, para calcular imágenes huérfanas sin releer. */
  previousState?: SiteBuilderState | null;
}): Promise<BuilderSaveResult> {
  const { tenantId, siteId, state } = input;

  if (!state || !Array.isArray(state.sections)) {
    throw new Error('Estado del constructor inválido');
  }

  const serializedSize = JSON.stringify(state).length;
  if (serializedSize > SITE_BUILDER_MAX_STATE_BYTES) {
    throw new Error(
      'El contenido del sitio es demasiado grande para guardarse en la nube. ' +
        'Sube las imágenes a Storage en lugar de incrustarlas.'
    );
  }

  const embeddedUpload = collectBuilderImageRefs(state).find(
    (image) => isDataUrl(image.url) && image.url.length > 64_000
  );
  if (embeddedUpload) {
    throw new Error(
      'Hay una imagen incrustada en el contenido. Debe subirse a Storage antes de guardar.'
    );
  }

  const db = firebaseClient.db();
  const docRef = doc(db, getSiteBuilderDocPath(tenantId, siteId));
  const snapshot = await getDoc(docRef);
  const isNew = !snapshot.exists();
  const storedState = isNew
    ? null
    : ((snapshot.data() as Partial<SiteBuilderDocument>).state ?? null);

  const panelId = normalizePanelId(input.panelId);
  const moduleContext = getPanelModuleContext(panelId);

  await setDoc(
    docRef,
    {
      tenantId,
      siteId,
      businessId: input.businessId ?? null,
      panelId,
      schemaVersion: SITE_BUILDER_SCHEMA_VERSION,
      enabledModules: moduleContext.moduleIds,
      state,
      updatedBy: input.updatedBy ?? null,
      updatedAt: serverTimestamp(),
      ...(isNew ? { createdAt: serverTimestamp() } : {}),
    },
    { merge: true }
  );

  const previousState =
    input.previousState === undefined ? storedState : input.previousState;

  return deleteRemovedBuilderImages(previousState, state);
}

// ============================================
// BORRADO COMPLETO
// ============================================

export async function deleteSiteBuilder(input: {
  tenantId: string;
  siteId: string;
}): Promise<void> {
  const db = firebaseClient.db();
  const docRef = doc(db, getSiteBuilderDocPath(input.tenantId, input.siteId));
  const snapshot = await getDoc(docRef);

  if (snapshot.exists()) {
    const state = (snapshot.data() as Partial<SiteBuilderDocument>).state;
    if (state) {
      await Promise.all(
        [...collectBuilderImageUrls(state)].map(async (url) => {
          if (!isBuilderImageUrl(url)) return;
          try {
            await deleteBuilderImageByUrl(url);
          } catch {
            // Si una imagen no se puede borrar, no bloquea el borrado del sitio.
          }
        })
      );
    }
  }

  await deleteDoc(docRef);
}
