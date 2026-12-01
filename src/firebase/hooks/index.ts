/**
 * Work2Job - Firebase React Hooks
 * Hooks personalizados para React Query + Firebase
 */

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  onSnapshot,
  QueryConstraint,
  DocumentData,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { firebaseClient } from '../config/firebase';
import type { PaginatedResult, QueryParams, FilterParams } from '@/types';

// ============================================
// TYPES
// ============================================

export interface UseFirestoreOptions<T> {
  enabled?: boolean;
  staleTime?: number;
  gcTime?: number;
}

export interface UseFirestoreListOptions<T> extends UseFirestoreOptions<T[]> {
  constraints?: QueryConstraint[];
  pageSize?: number;
}

export interface UseFirestoreDocOptions<T> extends UseFirestoreOptions<T> {
  id?: string;
}

// ============================================
// COLLECTION REFERENCE HELPERS
// ============================================

function getCollectionRef(path: string) {
  const db = firebaseClient.db();
  return collection(db, path);
}

function getDocRef(path: string, id: string) {
  const db = firebaseClient.db();
  return doc(db, path, id);
}

// ============================================
// REAL-TIME SUBSCRIPTION HOOK
// ============================================

export function useFirestoreSubscription<T>(
  path: string,
  constraints: QueryConstraint[] = [],
  options: UseFirestoreOptions<T[]> = {}
) {
  const { enabled = true, ...queryOptions } = options;
  const queryClient = useQueryClient();
  const queryKey = ['firestore', path, ...constraints.map(c => c.toString())];

  return useQuery<T[]>({
    queryKey,
    enabled,
    ...queryOptions,
    queryFn: async () => {
      const colRef = getCollectionRef(path);
      const q = constraints.length > 0 ? query(colRef, ...constraints) : colRef;
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as unknown as T));
    },
  });
}

// ============================================
// SINGLE DOCUMENT HOOKS
// ============================================

export function useFirestoreDoc<T extends DocumentData>(
  path: string,
  id: string,
  options: UseFirestoreDocOptions<T> = {}
) {
  const { enabled = true, ...queryOptions } = options;
  const queryKey = ['firestore', path, id];

  return useQuery<T | null>({
    queryKey,
    enabled: enabled && !!id,
    ...queryOptions,
    queryFn: async () => {
      const docRef = getDocRef(path, id);
      const snapshot = await getDoc(docRef);
      if (!snapshot.exists()) return null;
      return { id: snapshot.id, ...snapshot.data() } as unknown as T;
    },
  });
}

export function useCreateDoc<T extends DocumentData, TData extends Partial<T>>(
  path: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: TData) => {
      const colRef = getCollectionRef(path);
      const docRef = await addDoc(colRef, {
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);
      return { id: docRef.id, ...data } as unknown as T;
    },
    onSuccess: (newDoc) => {
      queryClient.invalidateQueries({ queryKey: ['firestore', path] });
      queryClient.setQueryData(['firestore', path, newDoc.id], newDoc);
    },
  });
}

export function useUpdateDoc<T extends DocumentData, TData extends Partial<T>>(
  path: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: TData }) => {
      const docRef = getDocRef(path, id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date(),
      } as any);
      return { id, ...data } as unknown as T;
    },
    onSuccess: (updatedDoc) => {
      queryClient.invalidateQueries({ queryKey: ['firestore', path] });
      queryClient.setQueryData(['firestore', path, updatedDoc.id], updatedDoc);
    },
  });
}

export function useDeleteDoc(path: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const docRef = getDocRef(path, id);
      await deleteDoc(docRef);
      return id;
    },
    onSuccess: (id) => {
      queryClient.invalidateQueries({ queryKey: ['firestore', path] });
      queryClient.removeQueries({ queryKey: ['firestore', path, id] });
    },
  });
}

// ============================================
// LIST WITH PAGINATION HOOK
// ============================================

export function useFirestoreList<T extends DocumentData>(
  path: string,
  params: QueryParams = { limit: 20, offset: 0, filters: [] },
  options: UseFirestoreListOptions<T> = {}
) {
  const { constraints = [], pageSize = 20, ...queryOptions } = options;

  // Construir constraints desde params
  const buildConstraints = () => {
    const cs: QueryConstraint[] = [...constraints];

    params.filters.forEach(filter => {
      cs.push(where(filter.field, filter.operator as any, filter.value));
    });

    if (params.orderBy) {
      cs.push(orderBy(params.orderBy, params.orderDirection || 'desc'));
    }

    cs.push(limit(params.limit || pageSize));

    return cs;
  };

  const queryKey = ['firestore', path, 'list', params];

  return useQuery<PaginatedResult<T>>({
    queryKey,
    ...queryOptions,
    queryFn: async () => {
      const colRef = getCollectionRef(path);
      const q = query(colRef, ...buildConstraints());
      const snapshot = await getDocs(q);

      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as unknown as T));

      // Para total count, haríamos query separado en producción
      // Aquí simulamos
      return {
        data,
        total: data.length,
        page: Math.floor((params.offset || 0) / (params.limit || pageSize)) + 1,
        pageSize: params.limit || pageSize,
        hasMore: data.length === (params.limit || pageSize),
      };
    },
  });
}

// ============================================
// INFINITE QUERY HOOK
// ============================================

export function useFirestoreInfiniteList<T extends DocumentData>(
  path: string,
  baseConstraints: QueryConstraint[] = [],
  pageSize = 20
) {
  const queryKey = ['firestore', path, 'infinite', ...baseConstraints.map(c => c.toString())];

  return useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }) => {
      const colRef = getCollectionRef(path);
      const constraints = [
        ...baseConstraints,
        orderBy('createdAt', 'desc'),
        limit(pageSize + 1), // +1 para saber si hay más
      ];

      if (pageParam) {
        constraints.push(startAfter(pageParam));
      }

      const q = query(colRef, ...constraints);
      const snapshot = await getDocs(q);
      const docs = snapshot.docs;

      const hasMore = docs.length > pageSize;
      const items = hasMore ? docs.slice(0, pageSize) : docs;
      const lastDoc = hasMore ? docs[pageSize - 1] : null;

      return {
        data: items.map(doc => ({ id: doc.id, ...doc.data() } as unknown as T)),
        nextCursor: lastDoc,
        hasMore,
      };
    },
    initialPageParam: null as QueryDocumentSnapshot | null,
    getNextPageParam: (lastPage: { data: T[]; nextCursor: QueryDocumentSnapshot | null; hasMore: boolean }) => lastPage.hasMore ? lastPage.nextCursor : undefined,
  });
}

// ============================================
// REAL-TIME HOOK (onSnapshot)
// ============================================

export function useFirestoreRealtime<T extends DocumentData>(
  path: string,
  constraints: QueryConstraint[] = []
) {
  // Este hook usaría useSyncExternalStore o similar
  // Para simplicidad, retorna la query standard
  // En producción implementar con onSnapshot + useSyncExternalStore
  return useFirestoreSubscription<T>(path, constraints);
}

// ============================================
// TENANT-AWARE HOOKS
// ============================================

export function useTenantCollection<T extends DocumentData>(
  collectionName: string,
  params: QueryParams = { limit: 20, offset: 0, filters: [] },
  options: UseFirestoreListOptions<T> = {}
) {
  // Este hook se usaría dentro del MultiTenantContext
  // Obtiene el tenantId actual y construye la ruta
  // Ejemplo: tenants/{tenantId}/menuItems

  // Por ahora retorna hook base - implementar con useMultiTenant
  console.warn('useTenantCollection requires MultiTenantContext');
  return useFirestoreList<T>(collectionName, params, options);
}

// ============================================
// CLOUD FUNCTIONS HOOKS
// ============================================

export function useCallableFunction<TRequest, TResponse>(functionName: string) {
  const queryClient = useQueryClient();

  return useMutation<TResponse, Error, TRequest>({
    mutationFn: async (data: TRequest) => {
      const functions = firebaseClient.functions();
      const { httpsCallable } = await import('firebase/functions');
      const callable = httpsCallable<TRequest, TResponse>(functions, functionName);
      const result = await callable(data);
      return result.data;
    },
    onSuccess: () => {
      // Invalidar queries relacionadas si es necesario
    },
  });
}

// Hooks específicos para funciones comunes
export function useCreateTenant() {
  return useCallableFunction<any, { tenantId: string }>('createTenant');
}

export function useDeliverSite() {
  return useCallableFunction<any, { deliveryId: string }>('deliverSiteToClient');
}

export function useSwitchTenant() {
  return useCallableFunction<{ tenantId: string }, { success: boolean }>('switchTenantContext');
}

export function useInstallModule() {
  return useCallableFunction<{ tenantId: string; moduleId: string; config?: any }, { success: boolean }>('installModule');
}

export function useGetSuperAdminMetrics() {
  return useCallableFunction<void, any>('getSuperAdminMetrics');
}

// ============================================
// UTILITY HOOKS
// ============================================

export function useFirestoreBatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (operations: Array<{
      type: 'create' | 'update' | 'delete';
      path: string;
      id?: string;
      data?: any;
    }>) => {
      const db = firebaseClient.db();
      const { writeBatch } = await import('firebase/firestore');
      const batch = writeBatch(db);

      operations.forEach(op => {
        const ref = op.id ? doc(db, op.path, op.id) : doc(collection(db, op.path));
        switch (op.type) {
          case 'create':
            batch.set(ref, { ...op.data, createdAt: new Date(), updatedAt: new Date() });
            break;
          case 'update':
            batch.update(ref, { ...op.data, updatedAt: new Date() });
            break;
          case 'delete':
            batch.delete(ref);
            break;
        }
      });

      await batch.commit();
      return operations.length;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['firestore'] });
    },
  });
}

export default {
  useFirestoreDoc,
  useFirestoreList,
  useFirestoreInfiniteList,
  useFirestoreSubscription,
  useCreateDoc,
  useUpdateDoc,
  useDeleteDoc,
  useTenantCollection,
  useCallableFunction,
  useCreateTenant,
  useDeliverSite,
  useSwitchTenant,
  useInstallModule,
  useGetSuperAdminMetrics,
  useFirestoreBatch,
};