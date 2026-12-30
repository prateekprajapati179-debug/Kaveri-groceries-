export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export type Language = 'en' | 'hi';

export type UserRole = 'admin' | 'staff';

export type PackagingShape =
  | 'sack'
  | 'pouch'
  | 'bottle'
  | 'jar'
  | 'box'
  | 'tin'
  | 'can'
  | 'bar'
  | 'carton'
  | 'pack';

export type RoutePath =
  | '/'
  | '/products'
  | '/categories'
  | '/about'
  | '/contact'
  | '/admin'
  | '/404';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconName: string;
  groupImage: string;
  accentColor: string;
  featured: boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  price: number;
  mrp?: number;
  packSize: string;
  description: string;
  storageNote?: string;
  keywords?: string[];
  sku?: string;
  barcode?: string;
  stockQty?: number;
  lowStockThreshold?: number;
  availability: StockStatus;
  isFeatured: boolean;
  isBestSeller: boolean;
  imageUrl?: string;
  packagingShape?: PackagingShape;
  packagingColor?: string;
  accentColor?: string;
  isSampleData: boolean;
  updatedAt: string;
}

export interface OpeningHour {
  days: string;
  hours: string;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  youtube: string;
}

export interface StoreConfig {
  storeName: string;
  shortName: string;
  logoUrl?: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  announcementText: string;
  showAnnouncement: boolean;
  aboutHeading: string;
  aboutBody: string;
  establishedYear: string;
  ownerName: string;
  gstin: string;
  fssaiNumber: string;
  whatsappHours: string;
  catalogueShareUrl: string;
  defaultLowStockThreshold: number;
  addressLine1: string;
  addressLine2: string;
  cityStatePin: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappNumber: string;
  email: string;
  mapEmbedLabel: string;
  mapDirectionsUrl: string;
  mapCoordinatesHint: string;
  openingHours: OpeningHour[];
  socialLinks: SocialLinks;
  isDemoPlaceholder: boolean;
}

export interface PromoBanner {
  id: string;
  title: string;
  titleHi?: string;
  subtitle: string;
  subtitleHi?: string;
  badgeText: string;
  badgeTextHi?: string;
  ctaLabel: string;
  ctaLabelHi?: string;
  targetCategoryId?: string;
  targetBrand?: string;
  validUntil: string;
  active: boolean;
  theme: 'emerald' | 'gold' | 'ivory';
  isDemoData: boolean;
}

export interface SeasonalCampaign {
  id: string;
  name: string;
  nameHi?: string;
  seasonLabel: string;
  seasonLabelHi?: string;
  description: string;
  descriptionHi?: string;
  startDate: string;
  endDate: string;
  active: boolean;
  featuredProductIds: string[];
  featuredCategoryIds: string[];
  accentTone: 'emerald' | 'gold';
  isDemoData: boolean;
}

export interface StaffSession {
  authenticated: boolean;
  username: string;
  displayName: string;
  role: UserRole;
  loggedInAt: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

export interface CustomerEnquiry {
  id: string;
  name: string;
  phone: string;
  message: string;
  createdAt: string;
}

export type AnalyticsEventType =
  | 'visit_start'
  | 'product_view'
  | 'category_view'
  | 'search_query'
  | 'whatsapp_click'
  | 'phone_click'
  | 'directions_click'
  | 'form_submit'
  | 'wishlist_add'
  | 'compare_add'
  | 'qr_download'
  | 'banner_click';

export type AnalyticsPreset = 'today' | '7d' | '30d' | '90d' | 'custom';

export interface AnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  timestamp: string; // ISO 8601 UTC timestamp
  visitorId: string; // Privacy-conscious anonymous random ID (no PII)
  sessionId: string; // Session-scoped ID (refresh-safe, 30 min idle timeout)
  deviceType: 'mobile' | 'desktop';
  productId?: string;
  productName?: string;
  productBrand?: string;
  productSku?: string;
  categoryId?: string;
  categoryName?: string;
  searchQuery?: string;
  isOutOfStock?: boolean;
  bannerId?: string;
  bannerTitle?: string;
  pagePath?: RoutePath;
}

export interface AnalyticsState {
  events: AnalyticsEvent[];
  storageMode: 'local_only' | 'cloud_connected';
}
