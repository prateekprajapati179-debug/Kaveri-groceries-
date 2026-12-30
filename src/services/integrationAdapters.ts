import type { AnalyticsEvent, Category, Product, StoreConfig } from '../types/store';

/**
 * Integration-ready contracts for connecting Firebase or Supabase in production.
 * No live backend is connected in this demo storefront.
 */
export type BackendProvider = 'local' | 'firebase' | 'supabase';

export interface BackendConfigStatus {
  provider: BackendProvider;
  isConfigured: boolean;
  hasAuthConfig: boolean;
  hasStorageConfig: boolean;
  notes: string;
}

export interface ProductRepository {
  list(): Promise<Product[]>;
  save(product: Product): Promise<void>;
  remove(productId: string): Promise<void>;
}

export interface CategoryRepository {
  list(): Promise<Category[]>;
  save(category: Category): Promise<void>;
  remove(categoryId: string): Promise<void>;
}

export interface StoreRepository {
  load(): Promise<StoreConfig>;
  save(config: StoreConfig): Promise<void>;
}

export interface AnalyticsEventRepository {
  append(event: AnalyticsEvent): Promise<void>;
  listByRange(startIso: string, endIso: string): Promise<AnalyticsEvent[]>;
  clear(): Promise<void>;
}

export interface ImageStorageAdapter {
  uploadProductImage(file: File, pathPrefix: string): Promise<string>;
}

export interface AuthAdapter {
  signIn(email: string, password: string): Promise<{ uid: string; email: string }>;
  signOut(): Promise<void>;
  isReady: boolean;
}

export function inspectBackendConfig(): BackendConfigStatus {
  const provider = (import.meta.env.VITE_BACKEND_PROVIDER as BackendProvider | undefined) ?? 'local';
  const firebaseReady = Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID
  );
  const supabaseReady = Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  );

  if (provider === 'firebase') {
    return {
      provider: 'firebase',
      isConfigured: firebaseReady,
      hasAuthConfig: firebaseReady,
      hasStorageConfig: Boolean(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET),
      notes: firebaseReady
        ? 'Firebase environment keys detected. Wire Firestore & Auth SDK adapters.'
        : 'Firebase selected, but VITE_FIREBASE_* variables are not yet populated.',
    };
  }

  if (provider === 'supabase') {
    return {
      provider: 'supabase',
      isConfigured: supabaseReady,
      hasAuthConfig: supabaseReady,
      hasStorageConfig: supabaseReady,
      notes: supabaseReady
        ? 'Supabase environment keys detected. Wire Supabase client adapters.'
        : 'Supabase selected, but VITE_SUPABASE_* variables are not yet populated.',
    };
  }

  return {
    provider: 'local',
    isConfigured: false,
    hasAuthConfig: false,
    hasStorageConfig: false,
    notes:
      'Running in local browser demo mode (localStorage). Zero remote database or authentication server is connected.',
  };
}
