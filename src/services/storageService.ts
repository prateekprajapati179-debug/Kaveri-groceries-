import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_PROMO_BANNERS, INITIAL_SEASONAL_CAMPAIGNS } from '../data/initialOffers';
import { INITIAL_PRODUCTS } from '../data/initialProducts';
import { PRODUCT_IMAGE_MAP } from '../data/productImages';
import { INITIAL_STORE_CONFIG } from '../data/initialStore';
import type {
  Category,
  CustomerEnquiry,
  Language,
  Product,
  PromoBanner,
  SeasonalCampaign,
  StaffSession,
  StoreConfig,
} from '../types/store';
import { enrichProductMetadata } from '../utils/productMeta';

/**
 * Local demo storage layer backed by browser localStorage.
 *
 * NOTE: This does NOT connect to a remote database or persist data across devices.
 * To connect Firebase Firestore or Supabase in production, replace the read/write
 * methods below with async SDK calls while preserving the same data types.
 */
const STORAGE_KEYS = {
  products: 'kaveri_mart_demo_products_v4',
  categories: 'kaveri_mart_demo_categories_v2',
  storeConfig: 'kaveri_mart_demo_store_config_v3',
  enquiries: 'kaveri_mart_demo_enquiries_v1',
  session: 'kaveri_mart_demo_staff_session_v2',
  recentlyViewed: 'kaveri_mart_recently_viewed_v1',
  wishlist: 'kaveri_mart_wishlist_v1',
  compareList: 'kaveri_mart_compare_v1',
  language: 'kaveri_mart_lang_v1',
  banners: 'kaveri_mart_demo_banners_v1',
  campaigns: 'kaveri_mart_demo_campaigns_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const LOGGED_OUT_SESSION: StaffSession = {
  authenticated: false,
  username: '',
  displayName: '',
  role: 'staff',
  loggedInAt: '',
};

export const storageService = {
  loadProducts(defaultThreshold = INITIAL_STORE_CONFIG.defaultLowStockThreshold): Product[] {
    const saved = safeRead<Product[] | null>(STORAGE_KEYS.products, null);
    const source = Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PRODUCTS;
    return source.map((product) =>
      enrichProductMetadata(
        {
          ...product,
          imageUrl: product.imageUrl?.trim() ? product.imageUrl : PRODUCT_IMAGE_MAP[product.id],
        },
        defaultThreshold
      )
    );
  },
  saveProducts(products: Product[]): boolean {
    return safeWrite(STORAGE_KEYS.products, products);
  },

  loadCategories(): Category[] {
    const saved = safeRead<Category[] | null>(STORAGE_KEYS.categories, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_CATEGORIES;
  },
  saveCategories(categories: Category[]): boolean {
    return safeWrite(STORAGE_KEYS.categories, categories);
  },

  loadStoreConfig(): StoreConfig {
    const saved = safeRead<Partial<StoreConfig> | null>(STORAGE_KEYS.storeConfig, null);
    if (!saved) return INITIAL_STORE_CONFIG;
    return {
      ...INITIAL_STORE_CONFIG,
      ...saved,
      socialLinks: {
        ...INITIAL_STORE_CONFIG.socialLinks,
        ...(saved.socialLinks ?? {}),
      },
      openingHours:
        Array.isArray(saved.openingHours) && saved.openingHours.length > 0
          ? saved.openingHours
          : INITIAL_STORE_CONFIG.openingHours,
    };
  },
  saveStoreConfig(config: StoreConfig): boolean {
    return safeWrite(STORAGE_KEYS.storeConfig, config);
  },

  loadBanners(): PromoBanner[] {
    const saved = safeRead<PromoBanner[] | null>(STORAGE_KEYS.banners, null);
    return Array.isArray(saved) ? saved : INITIAL_PROMO_BANNERS;
  },
  saveBanners(banners: PromoBanner[]): boolean {
    return safeWrite(STORAGE_KEYS.banners, banners);
  },

  loadCampaigns(): SeasonalCampaign[] {
    const saved = safeRead<SeasonalCampaign[] | null>(STORAGE_KEYS.campaigns, null);
    return Array.isArray(saved) ? saved : INITIAL_SEASONAL_CAMPAIGNS;
  },
  saveCampaigns(campaigns: SeasonalCampaign[]): boolean {
    return safeWrite(STORAGE_KEYS.campaigns, campaigns);
  },

  loadEnquiries(): CustomerEnquiry[] {
    return safeRead<CustomerEnquiry[]>(STORAGE_KEYS.enquiries, []);
  },
  saveEnquiries(enquiries: CustomerEnquiry[]): boolean {
    return safeWrite(STORAGE_KEYS.enquiries, enquiries);
  },

  loadSession(): StaffSession {
    const saved = safeRead<StaffSession | null>(STORAGE_KEYS.session, null);
    if (!saved || !saved.authenticated) return LOGGED_OUT_SESSION;
    return saved;
  },
  saveSession(session: StaffSession): void {
    safeWrite(STORAGE_KEYS.session, session);
  },
  clearSession(): void {
    safeWrite(STORAGE_KEYS.session, LOGGED_OUT_SESSION);
  },

  loadRecentlyViewed(): string[] {
    const saved = safeRead<string[]>(STORAGE_KEYS.recentlyViewed, []);
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string').slice(0, 12) : [];
  },
  saveRecentlyViewed(ids: string[]): void {
    safeWrite(STORAGE_KEYS.recentlyViewed, ids.slice(0, 12));
  },

  loadWishlist(): string[] {
    const saved = safeRead<string[]>(STORAGE_KEYS.wishlist, []);
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : [];
  },
  saveWishlist(ids: string[]): void {
    safeWrite(STORAGE_KEYS.wishlist, ids);
  },

  loadCompareList(): string[] {
    const saved = safeRead<string[]>(STORAGE_KEYS.compareList, []);
    return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string').slice(0, 3) : [];
  },
  saveCompareList(ids: string[]): void {
    safeWrite(STORAGE_KEYS.compareList, ids.slice(0, 3));
  },

  loadLanguage(): Language {
    const saved = safeRead<Language>(STORAGE_KEYS.language, 'en');
    return saved === 'hi' ? 'hi' : 'en';
  },
  saveLanguage(lang: Language): void {
    safeWrite(STORAGE_KEYS.language, lang);
  },

  resetAllDemoData(): {
    products: Product[];
    categories: Category[];
    storeConfig: StoreConfig;
    banners: PromoBanner[];
    campaigns: SeasonalCampaign[];
  } {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.products);
      window.localStorage.removeItem(STORAGE_KEYS.categories);
      window.localStorage.removeItem(STORAGE_KEYS.storeConfig);
      window.localStorage.removeItem(STORAGE_KEYS.enquiries);
      window.localStorage.removeItem(STORAGE_KEYS.banners);
      window.localStorage.removeItem(STORAGE_KEYS.campaigns);
    } catch {
      // Ignore storage errors in restricted contexts
    }
    return {
      products: INITIAL_PRODUCTS.map((p) =>
        enrichProductMetadata(p, INITIAL_STORE_CONFIG.defaultLowStockThreshold)
      ),
      categories: INITIAL_CATEGORIES,
      storeConfig: INITIAL_STORE_CONFIG,
      banners: INITIAL_PROMO_BANNERS,
      campaigns: INITIAL_SEASONAL_CAMPAIGNS,
    };
  },
};
