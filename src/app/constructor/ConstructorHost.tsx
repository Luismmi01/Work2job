'use client';

/**
 * Work2Job - Constructor Host
 *
 * Muestra el constructor (public/constructor.html) a pantalla completa y actúa
 * como puente con la app:
 *  - inyecta los módulos habilitados según el panel,
 *  - carga/guarda el estado en Firestore,
 *  - sube las imágenes a Storage y elimina las reemplazadas.
 *
 * Sin sesión o sin tenant/site, el constructor sigue funcionando solo con
 * localStorage (modo local), igual que antes.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { onAuthStateChange } from '@/core/auth/firebase-auth';
import { useDemoLandingBusiness } from '@/core/demo/landing-demo';
import { getPanelModuleContext, normalizePanelId } from '@/core/site-builder/modules';
import { uploadBuilderImage } from '@/core/site-builder/images';
import { loadSiteBuilder, saveSiteBuilder } from '@/core/site-builder/repository';
import type { SiteBuilderState } from '@/core/site-builder/types';

type PersistenceStatus = 'local' | 'cloud' | 'error';

interface HostMessage {
  source?: string;
  type?: string;
  id?: string;
  state?: SiteBuilderState;
  panelId?: string;
  modules?: string[];
  persist?: boolean;
  path?: string;
  dataUrl?: string;
  name?: string;
  contentType?: string;
}

const SAVE_DEBOUNCE_MS = 900;

export function ConstructorHost() {
  const searchParams = useSearchParams();
  const { business } = useDemoLandingBusiness();

  const panelId = normalizePanelId(searchParams.get('panel'));
  const tenantId = searchParams.get('tenant')?.trim() || business.id;
  const siteId = searchParams.get('site')?.trim() || tenantId;
  const businessId = searchParams.get('business')?.trim() || business.id;

  const moduleContext = useMemo(() => getPanelModuleContext(panelId), [panelId]);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const persistRef = useRef(false);
  const userIdRef = useRef<string | null>(null);
  const latestStateRef = useRef<SiteBuilderState | null>(null);
  const lastSavedStateRef = useRef<SiteBuilderState | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [status, setStatus] = useState<PersistenceStatus>('local');

  const postToFrame = useCallback((message: Record<string, unknown>) => {
    iframeRef.current?.contentWindow?.postMessage(
      { source: 'w2j-host', ...message },
      window.location.origin
    );
  }, []);

  const sendInit = useCallback(
    (state?: SiteBuilderState | null) => {
      postToFrame({
        type: 'init',
        panelId: moduleContext.panelId,
        modules: moduleContext.moduleIds,
        persist: persistRef.current,
        state: state ?? null,
      });
    },
    [moduleContext.panelId, moduleContext.moduleIds, postToFrame]
  );

  const flushSave = useCallback(async () => {
    const state = latestStateRef.current;
    if (!state || !persistRef.current || !tenantId || !siteId) return;

    try {
      await saveSiteBuilder({
        tenantId,
        siteId,
        panelId,
        businessId,
        state,
        previousState: lastSavedStateRef.current,
        updatedBy: userIdRef.current ?? undefined,
      });
      lastSavedStateRef.current = state;
      setStatus('cloud');
    } catch (error) {
      console.warn('[Constructor] No se pudo guardar en Firestore:', error);
      setStatus('error');
    }
  }, [tenantId, siteId, panelId, businessId]);

  const scheduleSave = useCallback(() => {
    if (!persistRef.current) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void flushSave();
    }, SAVE_DEBOUNCE_MS);
  }, [flushSave]);

  const handleUpload = useCallback(
    async (message: HostMessage) => {
      if (!message.id) return;

      if (!persistRef.current || !tenantId || !siteId || !message.dataUrl) {
        postToFrame({ type: 'upload-failed', id: message.id });
        return;
      }

      try {
        const uploaded = await uploadBuilderImage({
          tenantId,
          siteId,
          slot: message.path || 'image',
          dataUrl: message.dataUrl,
          contentType: message.contentType || 'image/jpeg',
          fileName: message.name,
        });
        postToFrame({ type: 'uploaded', id: message.id, url: uploaded.url });
      } catch (error) {
        console.warn('[Constructor] No se pudo subir la imagen:', error);
        postToFrame({ type: 'upload-failed', id: message.id });
      }
    },
    [tenantId, siteId, postToFrame]
  );

  // ==========================================
  // SESIÓN + CARGA INICIAL
  // ==========================================

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;

    try {
      unsubscribe = onAuthStateChange(async (user) => {
        if (!user || !tenantId || !siteId) {
          persistRef.current = false;
          userIdRef.current = null;
          setStatus('local');
          sendInit(lastSavedStateRef.current);
          return;
        }

        try {
          const stored = await loadSiteBuilder({ tenantId, siteId });
          persistRef.current = true;
          userIdRef.current = user.uid;
          lastSavedStateRef.current = stored?.state ?? null;
          latestStateRef.current = stored?.state ?? latestStateRef.current;
          setStatus(stored ? 'cloud' : 'local');
          sendInit(stored?.state ?? null);
        } catch (error) {
          console.warn('[Constructor] No se pudo cargar el borrador:', error);
          persistRef.current = false;
          userIdRef.current = null;
          setStatus('error');
          sendInit(null);
        }
      });
    } catch (error) {
      console.warn('[Constructor] Firebase Auth no disponible:', error);
      persistRef.current = false;
      setStatus('local');
    }

    return () => unsubscribe?.();
  }, [tenantId, siteId, sendInit]);

  // ==========================================
  // MENSAJES DESDE EL CONSTRUCTOR
  // ==========================================

  useEffect(() => {
    function onMessage(event: MessageEvent<HostMessage>) {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.source !== 'w2j-builder') return;

      if (data.type === 'ready') {
        sendInit(lastSavedStateRef.current);
        return;
      }

      if (data.type === 'state' && data.state) {
        latestStateRef.current = data.state;
        scheduleSave();
        return;
      }

      if (data.type === 'upload') {
        void handleUpload(data);
      }
    }

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [sendInit, scheduleSave, handleUpload]);

  // Guardado final al cerrar/ocultar la pestaña.
  useEffect(() => {
    function onBeforeUnload() {
      if (document.visibilityState !== 'hidden') return;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      void flushSave();
    }

    window.addEventListener('visibilitychange', onBeforeUnload);
    return () => {
      window.removeEventListener('visibilitychange', onBeforeUnload);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [flushSave]);

  const statusLabel =
    status === 'cloud'
      ? 'Guardado en la nube'
      : status === 'error'
        ? 'Guardado local (nube no disponible)'
        : 'Borrador local';

  return (
    <div className="fixed inset-0 bg-white">
      <iframe
        ref={iframeRef}
        src="/constructor.html"
        title="Constructor de sitios Work2Job"
        className="h-full w-full border-0"
        onLoad={() => sendInit(lastSavedStateRef.current)}
      />
      <span
        className={`pointer-events-none fixed bottom-3 right-3 z-50 rounded-full px-3 py-1 text-xs font-medium shadow-sm ${
          status === 'cloud'
            ? 'bg-emerald-600 text-white'
            : status === 'error'
              ? 'bg-amber-500 text-white'
              : 'bg-slate-800 text-white'
        }`}
        aria-live="polite"
      >
        {statusLabel}
      </span>
    </div>
  );
}
