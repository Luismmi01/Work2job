/**
 * Work2Job - Providers
 * Context providers for the application
 */

'use client';

import React, { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MultiTenantProvider } from '@/core/context/multi-tenant-context';
import { firebaseClient } from '@/firebase/config/firebase';

// ============================================
// QUERY CLIENT
// ============================================

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minuto
        gcTime: 5 * 60 * 1000, // 5 minutos (anteriormente cacheTime)
        retry: 1,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: always make a new query client
    return makeQueryClient();
  } else {
    // Browser: make a new query client if we don't already have one
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

// ============================================
// FIREBASE INITIALIZATION
// ============================================

function initializeFirebase() {
  if (typeof window !== 'undefined') {
    // Conectar emuladores en desarrollo
    if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_USE_EMULATORS === 'true') {
      firebaseClient.connectEmulators();
    }
  }
}

// ============================================
// PROVIDERS COMPONENT
// ============================================

export function Providers({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  // Inicializar Firebase solo en cliente
  React.useEffect(() => {
    initializeFirebase();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <MultiTenantProvider autoFetchProfile={true} autoFetchTenants={true}>
        {children}
      </MultiTenantProvider>
    </QueryClientProvider>
  );
}

export default Providers;