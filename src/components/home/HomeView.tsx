import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  QrCode,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import {
  HERO_STORE_IMAGE,
  PANTRY_HOUSEHOLD_IMAGE,
  SPICES_IMAGE,
  STAPLES_IMAGE,
  STORE_COUNTER_IMAGE,
  TEA_SNACKS_IMAGE,
} from '../../data/categories';
import { getLocalizedCategoryName, TRANSLATIONS } from '../../i18n/translations';
import type {
  Category,
  Language,
  Product,
  PromoBanner,
  RoutePath,
  SeasonalCampaign,
  StoreConfig,
} from '../../types/store';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { CategoryIcon } from '../common/CategoryIcon';
import { ProductCard } from '../catalogue/ProductCard';

interface HomeViewProps {
  store: StoreConfig;
  categories: Category[];
  products: Product[];
  recentlyViewedProducts: Product[];
  banners: PromoBanner[];
  campaigns: SeasonalCampaign[];
  language: Language;
  wishlistIds: Set<string>;
  compareIds: Set<string>;
  onToggleWishlist: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onClearRecentlyViewed: () => void;
  onBannerClick: (banner: PromoBanner) => void;
  onOpenQr: () => void;
  onNavigate: (path: RoutePath) => void;
  onSelectCategory: (categoryId: string) => void;
  onSelectBrand: (brand: string) => void;
  onViewProduct: (product: Product) => void;
  onEnquireProduct: (product: Product) => void;
  onContactClick: (channel: 'whatsapp' | 'phone' | 'directions' | 'form') => void;
}

const FEATURED_COLLECTIONS = [
  {
    title: 'Staples, Rice & Dal',
    titleHi: 'आटा, चावल और दाल',
    subtitle: 'Atta & Flour · Rice · Dal & Pulses · Sugar & Salt',
    subtitleHi: 'आटा · चावल · दाल · चीनी और नमक',
    image: STAPLES_IMAGE,
    categoryId: 'cat-atta',
  },
  {
    title: 'Oils, Ghee & Spices',
    titleHi: 'तेल, घी और मसाले',
    subtitle: 'Cooking Oil & Ghee · Spices & Masala',
    subtitleHi: 'खाना पकाने का तेल · घी · मसाले',
    image: SPICES_IMAGE,
    categoryId: 'cat-spices',
  },
  {
    title: 'Tea, Snacks & Dry Fruits',
    titleHi: 'चाय, स्नैक्स और सूखे मेवे',
    subtitle: 'Tea & Coffee · Dry Fruits · Biscuits · Namkeen',
    subtitleHi: 'चाय और कॉफी · सूखे मेवे · बिस्कुट · नमकीन',
    image: TEA_SNACKS_IMAGE,
    categoryId: 'cat-dry-fruits',
  },
  {
    title: 'Dairy, Packaged & Home Care',
    titleHi: 'डेयरी, पैकेज्ड और होम केयर',
    subtitle: 'Dairy · Packaged Food · Cleaning · Household',
    subtitleHi: 'डेयरी · पैकेज्ड फ़ूड · सफाई और घरेलू सामान',
    image: PANTRY_HOUSEHOLD_IMAGE,
    categoryId: 'cat-dairy',
  },
];

const POPULAR_BRANDS = [
  'Aashirvaad',
  'India Gate',
  'Tata Sampann',
  'Amul',
  'Fortune',
  'Happilo',
  'MDH',
  'Everest',
  "Haldiram's",
  'Britannia',
  'Maggi',
  'Surf Excel',
];

export function HomeView({
  store,
  categories,
  products,
  recentlyViewedProducts,
  banners,
  campaigns,
  language,
  wishlistIds,
  compareIds,
  onToggleWishlist,
  onToggleCompare,
  onClearRecentlyViewed,
  onBannerClick,
  onOpenQr,
  onNavigate,
  onSelectCategory,
  onSelectBrand,
  onViewProduct,
  onEnquireProduct,
  onContactClick,
}: HomeViewProps) {
  const t = TRANSLATIONS[language];
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));
  const productMap = new Map(products.map((p) => [p.id, p]));
  const popularProducts = products
    .filter((p) => p.isBestSeller || p.isFeatured)
    .slice(0, 8);
  const activeBanners = banners.filter((b) => b.active);
  const activeCampaign = campaigns.find((c) => c.active);
  const campaignProducts = activeCampaign
    ? activeCampaign.featuredProductIds
        .map((id) => productMap.get(id))
        .filter((p): p is Product => Boolean(p))
        .slice(0, 4)
    : [];

  const whatsappUrl = buildWhatsAppUrl(
    store.whatsappNumber,
    buildGeneralEnquiryMessage(store.storeName)
  );

  const trustPillars = [
    {
      icon: PackageCheck,
      title: language === 'hi' ? 'रोज़मर्रा की ज़रूरतें' : 'Everyday Essentials',
      detail:
        language === 'hi'
          ? '18 उपयोगी घरेलू श्रेणियों में चुनिंदा सामान।'
          : 'Curated staples across 18 practical household aisles.',
    },
    {
      icon: ShieldCheck,
      title: language === 'hi' ? 'भरोसेमंद ब्रांड्स' : 'Trusted Brands',
      detail:
        language === 'hi'
          ? 'पहचाने हुए राशन और घरेलू ब्रांड हमेशा उपलब्ध।'
          : 'Recognised pantry and household names stocked regularly.',
    },
    {
      icon: SearchCheck,
      title: language === 'hi' ? 'आसान खोज और तुलना' : 'Convenient Discovery',
      detail:
        language === 'hi'
          ? 'पैक साइज़, कीमत और उपलब्धता की तुरंत तुलना करें।'
          : 'Compare pack sizes, indicative prices, and stock before visiting.',
    },
    {
      icon: Users,
      title: language === 'hi' ? 'सीधा काउंटर सहयोग' : 'Personal Assistance',
      detail:
        language === 'hi'
          ? 'स्टोर काउंटर से तुरंत व्हाट्सएप या कॉल सहायता।'
          : 'Quick WhatsApp or phone support directly from the counter.',
    },
  ];

  return (
    <div className="bg-[#FBF8F1]">
      {/* HERO SECTION */}
      <section className="border-b border-[#E4DCCB] bg-[#FBF8F1]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
                {t.hero.eyebrow}
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.35rem,4.2vw,3.65rem)] font-semibold leading-[1.08] tracking-tight text-[#064E3B]">
                {store.heroHeadline}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52635B]">
                {store.heroSubheadline}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => onNavigate('/products')}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#064E3B] px-6 text-sm font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46] whitespace-nowrap"
                >
                  <span>{t.hero.browseProducts}</span>
                  <ArrowRight className="h-4 w-4 text-[#D1B26D]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#064E3B]/35 bg-white px-6 text-sm font-semibold text-[#064E3B] transition-colors hover:border-[#064E3B] hover:bg-[#EBF3EF] whitespace-nowrap"
                >
                  <Phone className="h-4 w-4" />
                  <span>{t.hero.contactStore}</span>
                </button>
              </div>

              <p className="mt-6 text-xs text-[#52635B]">{t.hero.footnote}</p>
            </div>

            {/* Hero Photo */}
            <div className="lg:col-span-7">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#F2ECE0] sm:min-h-[380px] lg:min-h-[440px]">
                <img
                  src={HERO_STORE_IMAGE}
                  alt="Interior of a modern Indian grocery store with emerald shelves stocked with staples, spices, oils, and everyday essentials"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#17261F]/78 via-[#17261F]/28 to-transparent p-6"
                  aria-hidden="true"
                />
                <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-end justify-between gap-3 text-[#FBF8F1]">
                  <div>
                    <p className="font-display text-lg font-medium leading-snug">
                      {store.storeName}
                    </p>
                    <p className="text-xs text-[#FBF8F1]/85">
                      {store.addressLine1} · {store.cityStatePin}
                    </p>
                  </div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onContactClick('whatsapp')}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#FBF8F1]/40 bg-[#17261F]/45 px-3.5 py-1.5 text-xs font-medium text-[#FBF8F1] backdrop-blur-xs transition-colors hover:bg-[#FBF8F1] hover:text-[#17261F] whitespace-nowrap"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{t.hero.whatsappDesk}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* TRUST SECTION */}
          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#E4DCCB] pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {trustPillars.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EBF3EF] text-[#064E3B]">
                  <item.icon className="h-4.5 w-4.5" />
                </span>
                <div>
                  <h2 className="font-sans text-sm font-semibold text-[#17261F]">{item.title}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#52635B]">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DYNAMIC OFFERS & PROMOTIONAL BANNERS */}
      {activeBanners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
                {t.home.offersEyebrow}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#17261F]">
                {t.home.offersHeading}
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {activeBanners.slice(0, 3).map((banner) => {
              const isEmerald = banner.theme === 'emerald';
              const isGold = banner.theme === 'gold';
              return (
                <div
                  key={banner.id}
                  className={`flex flex-col justify-between rounded-xl border p-5 transition-shadow hover:shadow-md ${
                    isEmerald
                      ? 'border-[#064E3B] bg-[#064E3B] text-[#FBF8F1]'
                      : isGold
                      ? 'border-[#B48A3E]/50 bg-[#F6EFD9] text-[#17261F]'
                      : 'border-[#E4DCCB] bg-white text-[#17261F]'
                  }`}
                >
                  <div>
                    <span
                      className={`inline-block text-[11px] font-semibold tracking-wider uppercase ${
                        isEmerald ? 'text-[#D1B26D]' : 'text-[#9A6B16]'
                      }`}
                    >
                      {language === 'hi' && banner.badgeTextHi ? banner.badgeTextHi : banner.badgeText}
                    </span>
                    <h3 className="mt-2 font-display text-lg font-semibold leading-snug">
                      {language === 'hi' && banner.titleHi ? banner.titleHi : banner.title}
                    </h3>
                    <p
                      className={`mt-1.5 text-xs leading-relaxed ${
                        isEmerald ? 'text-[#EBF3EF]/85' : 'text-[#52635B]'
                      }`}
                    >
                      {language === 'hi' && banner.subtitleHi ? banner.subtitleHi : banner.subtitle}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between gap-2 pt-3 border-t border-current/15">
                    <span
                      className={`text-[11px] tabular-nums ${
                        isEmerald ? 'text-[#EBF3EF]/70' : 'text-[#52635B]'
                      }`}
                    >
                      Valid till {banner.validUntil}
                    </span>
                    <button
                      type="button"
                      onClick={() => onBannerClick(banner)}
                      className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap ${
                        isEmerald ? 'text-[#D1B26D]' : 'text-[#064E3B]'
                      }`}
                    >
                      <span>{language === 'hi' && banner.ctaLabelHi ? banner.ctaLabelHi : banner.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* FEATURED CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
              {t.home.browseByAisle}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#17261F]">
              {t.home.featuredCategories}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/categories')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E3B] transition-colors hover:text-[#047857] whitespace-nowrap"
          >
            <span>{t.home.exploreAllCategories} ({categories.length})</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_COLLECTIONS.map((col) => (
            <button
              key={col.title}
              type="button"
              onClick={() => onSelectCategory(col.categoryId)}
              className="group flex flex-col overflow-hidden rounded-lg border border-[#E4DCCB] bg-white text-left transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2ECE0]">
                <img
                  src={col.image}
                  alt={col.title}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-4">
                <h3 className="font-display text-lg font-semibold text-[#17261F] group-hover:text-[#064E3B]">
                  {language === 'hi' ? col.titleHi : col.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#52635B]">
                  {language === 'hi' ? col.subtitleHi : col.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Full 18-category directory strip */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="flex min-h-[54px] items-center gap-2.5 rounded-md border border-[#E4DCCB] bg-white px-3 py-2 text-left transition-colors hover:border-[#064E3B] hover:bg-[#EBF3EF]"
              >
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#F2ECE0] text-[#064E3B]">
                  <CategoryIcon name={cat.iconName} className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-[#17261F]">
                    {getLocalizedCategoryName(cat.id, cat.name, language)}
                  </span>
                  <span className="block text-[11px] text-[#52635B] tabular-nums">
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* FESTIVAL / SEASONAL CAMPAIGN SPOTLIGHT */}
      {activeCampaign && campaignProducts.length > 0 && (
        <section className="border-y border-[#B48A3E]/35 bg-[#F6EFD9]/55">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#9A6B16] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {language === 'hi' && activeCampaign.seasonLabelHi
                      ? activeCampaign.seasonLabelHi
                      : activeCampaign.seasonLabel}
                  </span>
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold text-[#064E3B]">
                  {language === 'hi' && activeCampaign.nameHi ? activeCampaign.nameHi : activeCampaign.name}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm text-[#52635B]">
                  {language === 'hi' && activeCampaign.descriptionHi
                    ? activeCampaign.descriptionHi
                    : activeCampaign.description}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#9A6B16] tabular-nums">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>
                    {activeCampaign.startDate} – {activeCampaign.endDate}
                  </span>
                </p>
              </div>
              {activeCampaign.featuredCategoryIds[0] && (
                <button
                  type="button"
                  onClick={() => onSelectCategory(activeCampaign.featuredCategoryIds[0])}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#064E3B] px-4 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46] whitespace-nowrap"
                >
                  <span>{t.home.viewCampaignItems}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#D1B26D]" />
                </button>
              )}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {campaignProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={getLocalizedCategoryName(
                    product.categoryId,
                    categoryMap.get(product.categoryId) ?? 'Grocery',
                    language
                  )}
                  store={store}
                  language={language}
                  isWishlisted={wishlistIds.has(product.id)}
                  isCompared={compareIds.has(product.id)}
                  onToggleWishlist={onToggleWishlist}
                  onToggleCompare={onToggleCompare}
                  onViewDetails={onViewProduct}
                  onEnquireClick={onEnquireProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* POPULAR PRODUCTS */}
      <section className="border-b border-[#E4DCCB] bg-[#F2ECE0]/55">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
                {t.home.frequentlyRequested}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#17261F]">
                {t.home.popularProducts}
              </h2>
              <p className="mt-1.5 text-sm text-[#52635B]">{t.home.popularSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/products')}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#064E3B] bg-white px-4 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#064E3B] hover:text-white whitespace-nowrap"
            >
              <span>{t.home.viewAllProducts} ({products.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={getLocalizedCategoryName(
                  product.categoryId,
                  categoryMap.get(product.categoryId) ?? 'Grocery',
                  language
                )}
                store={store}
                language={language}
                isWishlisted={wishlistIds.has(product.id)}
                isCompared={compareIds.has(product.id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onViewDetails={onViewProduct}
                onEnquireClick={onEnquireProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* RECENTLY VIEWED PRODUCTS (PERSISTENT) */}
      {recentlyViewedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 pb-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#17261F]">
                {t.home.recentlyViewed}
              </h2>
              <p className="mt-1 text-xs text-[#52635B]">{t.home.recentlyViewedSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClearRecentlyViewed}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#52635B] hover:text-[#991B1B]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.home.clearHistory}</span>
            </button>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentlyViewedProducts.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={getLocalizedCategoryName(
                  product.categoryId,
                  categoryMap.get(product.categoryId) ?? 'Grocery',
                  language
                )}
                store={store}
                language={language}
                isWishlisted={wishlistIds.has(product.id)}
                isCompared={compareIds.has(product.id)}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
                onViewDetails={onViewProduct}
                onEnquireClick={onEnquireProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* TRUSTED BRANDS + WHY CHOOSE OUR STORE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
              {t.home.whyChooseEyebrow}
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#17261F]">
              {t.home.whyChooseHeading}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#52635B]">
              Instead of guessing whether your monthly ration items are on the shelf, browse our clean digital catalogue, confirm availability in one tap, and visit with confidence.
            </p>
            <div className="mt-7 space-y-5">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Sealed Branded Inventory',
                  text: 'All staples, packaged foods, and household supplies can be verified before purchase.',
                },
                {
                  icon: Tag,
                  title: 'Clear Pack Sizes & Pricing',
                  text: 'Compare weights, SKU codes, and indicative prices in INR easily on mobile or desktop.',
                },
                {
                  icon: Store,
                  title: 'Direct Neighbourhood Counter',
                  text: 'No middlemen apps or service fees—speak directly with the shop team.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#EBF3EF] text-[#064E3B]">
                    <item.icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-sans text-sm font-semibold text-[#17261F]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#52635B]">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="h-full rounded-xl border border-[#E4DCCB] bg-white p-7 sm:p-8">
              <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
                {t.home.trustedBrandsEyebrow}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#17261F]">
                {t.home.trustedBrandsHeading}
              </h3>
              <p className="mt-2 text-sm text-[#52635B]">
                Demo catalogue showcases popular Indian pantry, dairy, snack, and home care brands.
              </p>
              <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {POPULAR_BRANDS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => onSelectBrand(brand)}
                    className="flex h-14 items-center justify-center rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-center font-display text-sm font-semibold text-[#17261F] transition-colors hover:border-[#064E3B] hover:bg-[#EBF3EF] hover:text-[#064E3B]"
                  >
                    {brand}
                  </button>
                ))}
              </div>
              <p className="mt-6 border-t border-[#E4DCCB] pt-4 text-xs text-[#52635B]">
                Store owners can customize every product, brand, SKU, banner, campaign, and stock threshold from the Admin Dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* STORE INTRODUCTION & CONTACT / LOCATION */}
      <section className="border-t border-[#E4DCCB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#F2ECE0]">
                <img
                  src={STORE_COUNTER_IMAGE}
                  alt="Service counter and neatly organized spice shelves inside Kaveri Grocery Mart"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="flex flex-col justify-center lg:col-span-6 lg:pl-4">
              <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
                {t.home.aboutLocationEyebrow}
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#17261F]">
                {store.aboutHeading}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#52635B]">
                {store.aboutBody}
              </p>

              <div className="mt-6 space-y-3 text-sm text-[#17261F]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#064E3B]" />
                  <span>
                    <strong className="font-semibold">{store.addressLine1}</strong>, {store.cityStatePin}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#064E3B]" />
                  <span className="text-[#52635B]">
                    Open daily · {store.openingHours[0]?.hours ?? '7:30 AM – 9:30 PM'}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4.5 w-4.5 shrink-0 text-[#064E3B]" />
                  <a
                    href={`tel:${store.phoneRaw}`}
                    onClick={() => onContactClick('phone')}
                    className="font-medium text-[#064E3B] hover:underline tabular-nums"
                  >
                    {store.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-[#064E3B] px-5 text-sm font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46]"
                >
                  <span>{t.home.directionsContact}</span>
                  <ArrowRight className="h-4 w-4 text-[#D1B26D]" />
                </button>
                <button
                  type="button"
                  onClick={onOpenQr}
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-4 text-sm font-semibold text-[#064E3B] transition-colors hover:border-[#064E3B]"
                >
                  <QrCode className="h-4 w-4" />
                  <span>{t.home.scanCatalogueQr}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
