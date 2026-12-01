/**
 * Work2Job - Firebase Cloud Functions
 * Funciones de backend preparadas para despliegue
 * Estructura modular por funcionalidad
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import { getAdminDb, getAdminAuth, runTransaction, FieldValue } from '../config/firebase-admin';
import type { Tenant, Site, SiteDelivery, UserProfile, GiroType } from '@/types';

// ============================================
// INITIALIZATION
// ============================================

admin.initializeApp();

const db = getAdminDb();
const auth = getAdminAuth();

// ============================================
// HELPER FUNCTIONS
// ============================================

async function verifySuperAdmin(context: functions.https.CallableContext) {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Usuario no autenticado');
  }
  const user = await auth.getUser(context.auth.uid);
  const claims = user.customClaims || {};
  if (claims.role !== 'super_admin') {
    throw new functions.https.HttpsError('permission-denied', 'Se requieren permisos de Super Admin');
  }
  return user;
}

async function verifyTenantAccess(context: functions.https.CallableContext, tenantId: string) {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Usuario no autenticado');
  }
  const user = await auth.getUser(context.auth.uid);
  const claims = user.customClaims || {};
  if (claims.role === 'super_admin') return user;
  if (claims.tenantId !== tenantId) {
    throw new functions.https.HttpsError('permission-denied', 'No tienes acceso a este tenant');
  }
  return user;
}

function timestamp() {
  return FieldValue.serverTimestamp();
}

// ============================================
// TENANT MANAGEMENT FUNCTIONS
// ============================================

export const createTenant = functions.https.onCall(async (data, context) => {
  const adminUser = await verifySuperAdmin(context);

  const { name, slug, giro, plan, ownerId, branding, settings } = data;

  // Validaciones
  if (!name || !slug || !giro || !plan || !ownerId) {
    throw new functions.https.HttpsError('invalid-argument', 'Faltan campos requeridos');
  }

  // Verificar slug único
  const slugQuery = await db.collection('tenants').where('slug', '==', slug).limit(1).get();
  if (!slugQuery.empty) {
    throw new functions.https.HttpsError('already-exists', 'El slug ya está en uso');
  }

  // Verificar owner existe
  try {
    await auth.getUser(ownerId);
  } catch {
    throw new functions.https.HttpsError('not-found', 'El ownerId no corresponde a un usuario válido');
  }

  const now = admin.firestore.Timestamp.now();
  const tenantData: Partial<Tenant> = {
    ownerId,
    name,
    slug,
    giro,
    plan,
    billingCycle: data.billingCycle || 'monthly',
    status: 'pending_setup',
    branding: branding || {
      primaryColor: '#0A2540',
      secondaryColor: '#344d7a',
      fontFamily: 'Inter',
    },
    settings: settings || {
      timezone: 'America/Mexico_City',
      locale: 'es-MX',
      currency: 'MXN',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '24h',
      features: {},
      integrations: {},
      notifications: { email: { enabled: true, templates: {} }, sms: { enabled: false }, push: { enabled: true }, whatsapp: { enabled: false, templates: {} } },
    },
    metadata: {
      socialLinks: {},
      seo: { title: name, description: '', keywords: [] },
    },
    createdAt: now,
    updatedAt: now,
  };

  const tenantRef = await db.collection('tenants').add(tenantData);

  // Asignar custom claims al owner
  await auth.setCustomUserClaims(ownerId, {
    role: 'business_owner',
    tenantId: tenantRef.id,
    permissions: ['manage_tenant', 'manage_site', 'manage_module', 'manage_users', 'view_reports'],
  });

  // Log de actividad
  await db.collection('activityLog').add({
    type: 'tenant_created',
    tenantId: tenantRef.id,
    userId: adminUser.uid,
    description: `Tenant "${name}" creado por Super Admin`,
    metadata: { giro, plan, ownerId },
    createdAt: now,
  });

  return { tenantId: tenantRef.id, ...tenantData };
});

export const updateTenant = functions.https.onCall(async (data, context) => {
  const { tenantId, ...updates } = data;
  await verifyTenantAccess(context, tenantId);

  const allowedUpdates = ['name', 'plan', 'billingCycle', 'status', 'branding', 'settings', 'metadata'];
  const filteredUpdates: Record<string, unknown> = {};
  for (const key of allowedUpdates) {
    if (key in updates) filteredUpdates[key] = updates[key];
  }

  filteredUpdates.updatedAt = timestamp();

  await db.collection('tenants').doc(tenantId).update(filteredUpdates);

  return { success: true };
});

export const deleteTenant = functions.https.onCall(async (data, context) => {
  await verifySuperAdmin(context);
  const { tenantId } = data;

  // Borrar en transacción: tenant + subcolecciones
  await runTransaction(async (transaction) => {
    const tenantRef = db.collection('tenants').doc(tenantId);
    transaction.delete(tenantRef);

    // Nota: En producción usar Firebase Admin SDK para borrar subcolecciones recursivamente
    // o Cloud Function programada para limpieza
  });

  return { success: true };
});

export const listTenants = functions.https.onCall(async (data, context) => {
  await verifySuperAdmin(context);
  const { status, giro, limit = 50, offset = 0 } = data;

  let query: admin.firestore.Query = db.collection('tenants').orderBy('createdAt', 'desc');

  if (status) query = query.where('status', '==', status);
  if (giro) query = query.where('giro', '==', giro);

  const snapshot = await query.limit(limit).offset(offset).get();

  const tenants = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return { tenants };
});

// ============================================
// SITE MANAGEMENT FUNCTIONS
// ============================================

export const createSite = functions.https.onCall(async (data, context) => {
  const { tenantId, templateId, name, createdBy } = data;
  await verifyTenantAccess(context, tenantId);

  // Verificar template existe
  const templateDoc = await db.collection('templates').doc(templateId).get();
  if (!templateDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'Plantilla no encontrada');
  }

  const template = templateDoc.data()!;

  const now = admin.firestore.Timestamp.now();
  const siteData: Partial<Site> = {
    tenantId,
    templateId,
    name: name || `${template.name} - ${new Date().toLocaleDateString()}`,
    status: 'draft',
    pages: template.blocks
      .filter((b: any) => b.required)
      .map((block: any, index: number) => ({
        id: `page_${Date.now()}_${index}`,
        siteId: '', // Se actualiza después
        name: block.name,
        slug: block.name.toLowerCase().replace(/\s+/g, '-'),
        title: block.name,
        description: '',
        blocks: [{
          id: `block_${Date.now()}_${index}`,
          type: block.type,
          name: block.name,
          props: block.defaultProps,
          style: block.defaultStyle,
          sortOrder: 0,
        }],
        seo: { title: block.name, description: '', keywords: [] },
        isHome: index === 0,
        isPublished: false,
        sortOrder: index,
        createdAt: now,
        updatedAt: now,
      })),
    globalStyles: template.globalStyles,
    seo: template.metadata?.seo || { title: name, description: '', keywords: [] },
    analytics: { googleAnalytics: '', googleTagManager: '', facebookPixel: '', customScripts: [] },
    publishing: { sslEnabled: true, cdnEnabled: true, cacheControl: 'public, max-age=3600' },
    version: 1,
    createdAt: now,
    updatedAt: now,
    createdBy,
  };

  const siteRef = await db.collection('sites').add(siteData);

  // Actualizar pages con siteId
  const batch = db.batch();
  siteData.pages?.forEach((page, index) => {
    const pageRef = siteRef.collection('pages').doc(page.id);
    batch.set(pageRef, { ...page, siteId: siteRef.id });
  });
  await batch.commit();

  return { siteId: siteRef.id, ...siteData };
});

export const publishSite = functions.https.onCall(async (data, context) => {
  const { siteId } = data;
  const siteDoc = await db.collection('sites').doc(siteId).get();
  if (!siteDoc.exists) throw new functions.https.HttpsError('not-found', 'Sitio no encontrado');

  const site = siteDoc.data()!;
  await verifyTenantAccess(context, site.tenantId);

  await db.collection('sites').doc(siteId).update({
    status: 'published',
    publishedAt: timestamp(),
    updatedAt: timestamp(),
    publishedVersion: site.version,
  });

  // Trigger rebuild en Hosting (se haría via Cloud Build o similar)
  // await triggerSiteBuild(siteId);

  return { success: true, siteId };
});

export const cloneSite = functions.https.onCall(async (data, context) => {
  await verifySuperAdmin(context);
  const { sourceSiteId, targetTenantId, newName } = data;

  const sourceDoc = await db.collection('sites').doc(sourceSiteId).get();
  if (!sourceDoc.exists) throw new functions.https.HttpsError('not-found', 'Sitio origen no encontrado');

  const sourceSite = sourceDoc.data()!;

  // Verificar tenant destino
  const targetTenantDoc = await db.collection('tenants').doc(targetTenantId).get();
  if (!targetTenantDoc.exists) throw new functions.https.HttpsError('not-found', 'Tenant destino no encontrado');

  const now = admin.firestore.Timestamp.now();
  const clonedSite = {
    ...sourceSite,
    id: undefined,
    tenantId: targetTenantId,
    name: newName || `${sourceSite.name} (Copia)`,
    status: 'draft',
    version: 1,
    publishedVersion: undefined,
    publishedAt: undefined,
    createdAt: now,
    updatedAt: now,
    createdBy: context.auth!.uid,
  };

  const siteRef = await db.collection('sites').add(clonedSite);

  // Clonar páginas
  const pagesSnap = await siteRef.collection('pages').get();
  // ... lógica de clonado de páginas

  return { siteId: siteRef.id };
});

// ============================================
// SITE DELIVERY (HERENCIA SUPER ADMIN -> CLIENTE)
// ============================================

export const deliverSiteToClient = functions.https.onCall(async (data, context) => {
  const adminUser = await verifySuperAdmin(context);
  const { siteId, targetTenantId, transferConfig } = data;

  // Validar sitio origen
  const siteDoc = await db.collection('sites').doc(siteId).get();
  if (!siteDoc.exists) throw new functions.https.HttpsError('not-found', 'Sitio no encontrado');
  const site = siteDoc.data()!;

  // Validar tenant destino
  const targetTenantDoc = await db.collection('tenants').doc(targetTenantId).get();
  if (!targetTenantDoc.exists) throw new functions.https.HttpsError('not-found', 'Tenant destino no encontrado');
  const targetTenant = targetTenantDoc.data()!;

  // Crear registro de entrega
  const deliveryId = `delivery_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = admin.firestore.Timestamp.now();

  const deliveryData: Partial<SiteDelivery> = {
    siteId,
    templateId: site.templateId,
    fromTenantId: site.tenantId,
    toTenantId: targetTenantId,
    status: 'in_progress',
    transferConfig: transferConfig || {
      cloneData: true,
      cloneUsers: false,
      cloneSettings: true,
      assignNewDomain: false,
      preserveIds: [],
      transformData: {},
    },
    progress: {
      step: 'initializing',
      totalSteps: 7,
      currentStep: 1,
      details: {},
      errors: [],
    },
    createdAt: now,
    startedAt: now,
    createdBy: adminUser.uid,
  };

  const deliveryRef = await db.collection('deliveries').add(deliveryData);

  // Ejecutar entrega en background (usar Cloud Task o función asíncrona)
  // processDelivery(deliveryRef.id);

  return { deliveryId, status: 'started' };
});

async function processDelivery(deliveryId: string) {
  const deliveryRef = db.collection('deliveries').doc(deliveryId);
  const deliveryDoc = await deliveryRef.get();
  if (!deliveryDoc.exists) return;

  const delivery = deliveryDoc.data()!;
  const { siteId, toTenantId, transferConfig, fromTenantId } = delivery;

  try {
    // Paso 1: Clonar sitio
    await updateDeliveryProgress(deliveryRef, 1, 'Clonando sitio...', { step: 'cloning_site' });
    const newSiteId = await cloneSiteForDelivery(siteId, toTenantId, transferConfig);

    // Paso 2: Clonar módulos SaaS
    await updateDeliveryProgress(deliveryRef, 2, 'Clonando módulos SaaS...', { step: 'cloning_modules' });
    await cloneModulesForDelivery(fromTenantId, toTenantId, transferConfig);

    // Paso 3: Clonar datos del giro
    await updateDeliveryProgress(deliveryRef, 3, 'Clonando datos del negocio...', { step: 'cloning_data' });
    await cloneGiroDataForDelivery(fromTenantId, toTenantId, transferConfig);

    // Paso 4: Clonar usuarios (staff)
    if (transferConfig.cloneUsers) {
      await updateDeliveryProgress(deliveryRef, 4, 'Clonando usuarios...', { step: 'cloning_users' });
      await cloneUsersForDelivery(fromTenantId, toTenantId);
    } else {
      await updateDeliveryProgress(deliveryRef, 4, 'Usuarios omitidos', { step: 'skipping_users' });
    }

    // Paso 5: Configurar branding y dominio
    await updateDeliveryProgress(deliveryRef, 5, 'Configurando branding...', { step: 'configuring_branding' });
    await configureDeliveredSite(newSiteId, toTenantId, transferConfig);

    // Paso 6: Actualizar tenant destino
    await updateDeliveryProgress(deliveryRef, 6, 'Finalizando configuración...', { step: 'finalizing' });
    await finalizeDelivery(toTenantId, newSiteId, delivery.templateId);

    // Paso 7: Completado
    await updateDeliveryProgress(deliveryRef, 7, 'Entrega completada', { step: 'completed' });

    await deliveryRef.update({
      status: 'completed',
      progress: {
        step: 'completed',
        totalSteps: 7,
        currentStep: 7,
        details: { newSiteId },
        errors: [],
      },
      completedAt: timestamp(),
    });

  } catch (error) {
    await deliveryRef.update({
      status: 'failed',
      progress: {
        ...delivery.progress,
        errors: [...delivery.progress.errors, { step: delivery.progress.step, message: String(error), recoverable: false, timestamp: timestamp() }],
      },
    });
  }
}

async function updateDeliveryProgress(ref: admin.firestore.DocumentReference, step: number, message: string, details: Record<string, unknown>) {
  await ref.update({
    progress: {
      step: message,
      totalSteps: 7,
      currentStep: step,
      details,
      errors: [],
    },
  });
}

async function cloneSiteForDelivery(sourceSiteId: string, targetTenantId: string, config: any): Promise<string> {
  const sourceDoc = await db.collection('sites').doc(sourceSiteId).get();
  const sourceSite = sourceDoc.data()!;

  const now = admin.firestore.Timestamp.now();
  const newSite = {
    ...sourceSite,
    tenantId: targetTenantId,
    name: `${sourceSite.name} (Entregado)`,
    status: 'draft',
    version: 1,
    publishedVersion: undefined,
    publishedAt: undefined,
    createdAt: now,
    updatedAt: now,
    createdBy: 'system_delivery',
  };

  const siteRef = await db.collection('sites').add(newSite);

  // Clonar páginas
  const pagesSnap = await db.collection('sites').doc(sourceSiteId).collection('pages').get();
  const batch = db.batch();
  pagesSnap.docs.forEach(pageDoc => {
    const pageRef = siteRef.collection('pages').doc(pageDoc.id);
    batch.set(pageRef, { ...pageDoc.data(), siteId: siteRef.id });
  });
  await batch.commit();

  return siteRef.id;
}

async function cloneModulesForDelivery(fromTenantId: string, toTenantId: string, config: any) {
  const modulesSnap = await db.collection('tenants').doc(fromTenantId).collection('modules').get();
  const batch = db.batch();
  modulesSnap.docs.forEach(moduleDoc => {
    const moduleData = moduleDoc.data();
    const newRef = db.collection('tenants').doc(toTenantId).collection('modules').doc(moduleDoc.id);
    batch.set(newRef, {
      ...moduleData,
      status: 'active',
      installedAt: timestamp(),
      installedBy: 'system_delivery',
    });
  });
  await batch.commit();
}

async function cloneGiroDataForDelivery(fromTenantId: string, toTenantId: string, config: any) {
  // Obtener collections del giro desde la definición
  // Clonar cada colección relevante
  const collections = ['menuCategories', 'menuItems', 'tables', 'reservations', 'inventory', 'staff'];
  
  for (const coll of collections) {
    const snap = await db.collection('tenants').doc(fromTenantId).collection(coll).get();
    if (!snap.empty) {
      const batch = db.batch();
      snap.docs.forEach(doc => {
        const newRef = db.collection('tenants').doc(toTenantId).collection(coll).doc(doc.id);
        batch.set(newRef, { ...doc.data(), createdAt: timestamp(), updatedAt: timestamp() });
      });
      await batch.commit();
    }
  }
}

async function cloneUsersForDelivery(fromTenantId: string, toTenantId: string) {
  const usersSnap = await db.collection('tenants').doc(fromTenantId).collection('users').get();
  const batch = db.batch();
  usersSnap.docs.forEach(doc => {
    const newRef = db.collection('tenants').doc(toTenantId).collection('users').doc(doc.id);
    batch.set(newRef, { ...doc.data(), status: 'invited', invitedAt: timestamp() });
  });
  await batch.commit();
}

async function configureDeliveredSite(siteId: string, tenantId: string, config: any) {
  const tenantDoc = await db.collection('tenants').doc(tenantId).get();
  const tenant = tenantDoc.data()!;

  await db.collection('sites').doc(siteId).update({
    globalStyles: {
      colors: { primary: tenant.branding.primaryColor || '#0A2540' },
      // ... merge styles
    },
    publishing: {
      customDomain: config.newDomain,
    },
  });
}

async function finalizeDelivery(tenantId: string, siteId: string, templateId: string) {
  await db.collection('tenants').doc(tenantId).update({
    status: 'active',
    deliveredAt: timestamp(),
    'metadata.websiteUrl': `https://${siteId}.work2job.app`, // Placeholder
  });

  // Instalar módulos base del template
  const templateDoc = await db.collection('templates').doc(templateId).get();
  const template = templateDoc.data()!;
  
  for (const moduleId of template.requiredModules) {
    await db.collection('tenants').doc(tenantId).collection('modules').doc(moduleId).set({
      moduleId,
      version: '1.0.0',
      status: 'active',
      config: {},
      settings: {},
      data: {},
      installedAt: timestamp(),
      installedBy: 'system_delivery',
    });
  }
}

// ============================================
// USER MANAGEMENT FUNCTIONS
// ============================================

export const inviteUserToTenant = functions.https.onCall(async (data, context) => {
  const { tenantId, email, role, permissions } = data;
  await verifyTenantAccess(context, tenantId);

  // Verificar si usuario existe
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
  } catch {
    // Crear usuario si no existe
    userRecord = await auth.createUser({ email, emailVerified: false });
  }

  // Agregar a tenant
  await db.collection('tenants').doc(tenantId).collection('users').doc(userRecord.uid).set({
    role,
    permissions: permissions || ['module:read'],
    status: 'invited',
    invitedBy: context.auth!.uid,
    invitedAt: timestamp(),
  });

  // Enviar email de invitación (usar extension de Firebase o SendGrid)
  // await sendInvitationEmail(email, tenantId, role);

  return { userId: userRecord.uid, email };
});

export const switchTenantContext = functions.https.onCall(async (data, context) => {
  const { tenantId } = data;
  const user = await verifyTenantAccess(context, tenantId);

  // Actualizar custom claims
  const claims = user.customClaims || {};
  await auth.setCustomUserClaims(user.uid, {
    ...claims,
    tenantId,
    // Mantener role y permissions
  });

  return { success: true, tenantId };
});

// ============================================
// MODULE MANAGEMENT
// ============================================

export const installModule = functions.https.onCall(async (data, context) => {
  const { tenantId, moduleId, version, config } = data;
  await verifyTenantAccess(context, tenantId);

  // Verificar módulo existe en registry
  const moduleDoc = await db.collection('moduleRegistry').doc(moduleId).get();
  if (!moduleDoc.exists) {
    throw new functions.https.HttpsError('not-found', 'Módulo no encontrado en registry');
  }

  const now = admin.firestore.Timestamp.now();
  await db.collection('tenants').doc(tenantId).collection('modules').doc(moduleId).set({
    moduleId,
    version: version || '1.0.0',
    status: 'pending_setup',
    config: config || {},
    settings: {},
    data: {},
    installedAt: now,
    installedBy: context.auth!.uid,
    updatedAt: now,
  });

  return { success: true, moduleId };
});

export const uninstallModule = functions.https.onCall(async (data, context) => {
  const { tenantId, moduleId } = data;
  await verifyTenantAccess(context, tenantId);

  await db.collection('tenants').doc(tenantId).collection('modules').doc(moduleId).delete();

  return { success: true };
});

// ============================================
// ANALYTICS & REPORTING
// ============================================

export const getSuperAdminMetrics = functions.https.onCall(async (data, context) => {
  await verifySuperAdmin(context);

  const [tenantsSnap, sitesSnap, deliveriesSnap] = await Promise.all([
    db.collection('tenants').get(),
    db.collection('sites').get(),
    db.collection('deliveries').where('status', '==', 'completed').get(),
  ]);

  const tenants = tenantsSnap.docs.map(d => d.data());
  const sites = sitesSnap.docs.map(d => d.data());

  const metrics = {
    totalTenants: tenants.length,
    activeTenants: tenants.filter(t => t.status === 'active').length,
    totalSites: sites.length,
    publishedSites: sites.filter(s => s.status === 'published').length,
    revenue: {
      mrr: tenants.reduce((sum, t) => sum + (t.plan === 'starter' ? 29 : t.plan === 'professional' ? 79 : t.plan === 'enterprise' ? 199 : 0), 0),
      arr: 0,
      churnRate: 0,
      growthRate: 0,
      byPlan: {} as Record<string, number>,
      byGiro: {} as Record<string, number>,
    },
    usage: {
      apiCalls: 0,
      storageUsed: 0,
      bandwidthUsed: 0,
      activeUsers: 0,
      avgSessionDuration: 0,
    },
    giroDistribution: {} as Record<GiroType, number>,
    planDistribution: {} as Record<string, number>,
    recentActivity: [],
  };

  // Calcular distribuciones
  tenants.forEach(t => {
    metrics.giroDistribution[t.giro as keyof typeof metrics.giroDistribution] = (metrics.giroDistribution[t.giro as keyof typeof metrics.giroDistribution] || 0) + 1;
    metrics.planDistribution[t.plan] = (metrics.planDistribution[t.plan] || 0) + 1;
  });

  return metrics;
});

// ============================================
// WEBHOOKS
// ============================================

export const handleStripeWebhook = functions.https.onRequest(async (req, res) => {
  // Verificar signature de Stripe
  // Procesar eventos: payment_intent.succeeded, invoice.payment_failed, etc.
  // Actualizar tenant/plan en Firestore
  res.json({ received: true });
});

export const handleMercadoPagoWebhook = functions.https.onRequest(async (req, res) => {
  // Similar para MercadoPago
  res.json({ received: true });
});

// ============================================
// SCHEDULED FUNCTIONS
// ============================================

export const dailyTenantMetrics = functions.pubsub.schedule('0 2 * * *').timeZone('America/Mexico_City').onRun(async () => {
  // Calcular métricas diarias por tenant
  // Actualizar collection analytics
});

export const checkLowInventory = functions.pubsub.schedule('0 8 * * *').timeZone('America/Mexico_City').onRun(async () => {
  // Verificar stock bajo en todos los tenants con módulo restaurante
  // Enviar notificaciones
});

export const processPendingDeliveries = functions.pubsub.schedule('*/15 * * * *').timeZone('America/Mexico_City').onRun(async () => {
  const pendingDeliveries = await db.collection('deliveries')
    .where('status', '==', 'in_progress')
    .limit(10)
    .get();

  for (const doc of pendingDeliveries.docs) {
    // Verificar si ya se está procesando
    // Si no, continuar procesamiento
  }
});

export const cleanupTempFiles = functions.pubsub.schedule('0 3 * * *').timeZone('America/Mexico_City').onRun(async () => {
  // Limpiar archivos en storage/temp/ mayores a 24h
});

export default {
  createTenant,
  updateTenant,
  deleteTenant,
  listTenants,
  createSite,
  publishSite,
  cloneSite,
  deliverSiteToClient,
  inviteUserToTenant,
  switchTenantContext,
  installModule,
  uninstallModule,
  getSuperAdminMetrics,
  handleStripeWebhook,
  handleMercadoPagoWebhook,
  dailyTenantMetrics,
  checkLowInventory,
  processPendingDeliveries,
  cleanupTempFiles,
};