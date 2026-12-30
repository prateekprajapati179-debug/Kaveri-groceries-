import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, PackageSearch, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { getLocalizedCategoryName, TRANSLATIONS } from '../../i18n/translations';
import type { Category, Language, Product, StockStatus, StoreConfig } from '../../types/store';
import { formatINR } from '../../utils/whatsapp';
import { ProductCard } from './ProductCard';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'name_asc';
type PriceRangeOption = 'all' | 'under_100' | '100_250' | '250_500' | 'above_500';

const SUGGESTED_KEYWORDS = ['Basmati', 'Atta', 'Ghee', 'Almonds', 'Maggi', 'Tata'];

interface CatalogueViewProps {
  store: StoreConfig;
  categories: Category[];
  products: Product[];
  recentlyViewedProducts: Product[];
  selectedCategoryId: string;
  selectedBrand: string;
  language: Language;
  wishlistIds: Set<string>;
  compareIds: Set<string>;
  autoFocusSearch?: boolean;
  onSearchFocusedDone?: () => void;
  onCategoryChange: (categoryId: string) => void;
  onBrandChange: (brand: string) => void;
  onToggleWishlist: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onViewProduct: (product: Product) => void;
  onEnquireProduct: (product: Product) => void;
  onSearchRecorded: (term: string) => void;
}

export function CatalogueView({
  store,
  categories,
  products,
  recentlyViewedProducts,
  selectedCategoryId,
  selectedBrand,
  language,
  wishlistIds,
  compareIds,
  autoFocusSearch,
  onSearchFocusedDone,
  onCategoryChange,
  onBrandChange,
  onToggleWishlist,
  onToggleCompare,
  onViewProduct,
  onEnquireProduct,
  onSearchRecorded,
}: CatalogueViewProps) {
  const t = TRANSLATIONS[language].catalogue;
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedAvailability, setSelectedAvailability] = useState<'all' | StockStatus>('all');
  const [priceRange, setPriceRange] = useState<PriceRangeOption>('all');
  const [onlySaved, setOnlySaved] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (autoFocusSearch) {
      searchInputRef.current?.focus();
      onSearchFocusedDone?.();
    }
  }, [autoFocusSearch, onSearchFocusedDone]);

  // Debounced search term analytics tracking
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 3) return;
    const timer = window.setTimeout(() => onSearchRecorded(q), 900);
    return () => window.clearTimeout(timer);
  }, [searchQuery, onSearchRecorded]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const brands = useMemo(() => {
    const unique = new Set(products.map((p) => p.brand));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const matchesQuery = (p: Product, q: string) => {
    const catName = (categoryMap.get(p.categoryId) ?? '').toLowerCase();
    const keywords = (p.keywords ?? []).join(' ').toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.packSize.toLowerCase().includes(q) ||
      (p.sku ?? '').toLowerCase().includes(q) ||
      (p.barcode ?? '').toLowerCase().includes(q) ||
      catName.includes(q) ||
      keywords.includes(q)
    );
  };

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => matchesQuery(p, q)).slice(0, 6);
  }, [searchQuery, products, categoryMap]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (onlySaved && !wishlistIds.has(p.id)) return false;
      if (selectedCategoryId !== 'all' && p.categoryId !== selectedCategoryId) return false;
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) return false;
      if (selectedAvailability !== 'all' && p.availability !== selectedAvailability) return false;
      if (priceRange === 'under_100' && p.price >= 100) return false;
      if (priceRange === '100_250' && (p.price < 100 || p.price > 250)) return false;
      if (priceRange === '250_500' && (p.price < 250 || p.price > 500)) return false;
      if (priceRange === 'above_500' && p.price <= 500) return false;
      if (q && !matchesQuery(p, q)) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'featured':
        default: {
          const scoreA = (a.isBestSeller ? 2 : 0) + (a.isFeatured ? 1 : 0);
          const scoreB = (b.isBestSeller ? 2 : 0) + (b.isFeatured ? 1 : 0);
          if (scoreB !== scoreA) return scoreB - scoreA;
          return a.name.localeCompare(b.name);
        }
      }
    });
  }, [
    products,
    onlySaved,
    wishlistIds,
    searchQuery,
    selectedCategoryId,
    selectedBrand,
    selectedAvailability,
    priceRange,
    sortBy,
    categoryMap,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    onlySaved ||
    selectedCategoryId !== 'all' ||
    selectedBrand !== 'all' ||
    selectedAvailability !== 'all' ||
    priceRange !== 'all' ||
    sortBy !== 'featured';

  const handleResetFilters = () => {
    setSearchQuery('');
    setOnlySaved(false);
    onBrandChange('all');
    setSelectedAvailability('all');
    setPriceRange('all');
    setSortBy('featured');
    onCategoryChange('all');
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 180);
  };

  const activeCategoryName =
    selectedCategoryId === 'all'
      ? t.allProductsTitle
      : getLocalizedCategoryName(
          selectedCategoryId,
          categoryMap.get(selectedCategoryId) ?? 'Category',
          language
        );

  return (
    <div className="min-h-[70vh] bg-[#FBF8F1] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-[#E4DCCB] pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
              {t.eyebrow}
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#064E3B] sm:text-4xl">
              {activeCategoryName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#52635B]">{t.searchHint}</p>
          </div>
          <p className="text-xs text-[#52635B] md:text-right">
            Demo prices & inventory · In-store purchase only
          </p>
        </div>

        {/* Search + Filter Bar */}
        <div className="mt-6 flex flex-col gap-3 xl:flex-row xl:items-center">
          <div ref={searchContainerRef} className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#52635B]"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder={t.searchPlaceholder}
              aria-label="Search grocery products"
              className="h-11 w-full rounded-md border border-[#E4DCCB] bg-white pr-10 pl-10 text-sm text-[#17261F] placeholder:text-[#52635B]/70 focus:border-[#064E3B] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSuggestions(false);
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-[#52635B] hover:bg-[#F2ECE0] hover:text-[#17261F]"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {showSuggestions && suggestions.length > 0 && (
              <div
                className="absolute right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-lg border border-[#E4DCCB] bg-white shadow-lg"
                role="listbox"
                aria-label="Search suggestions"
              >
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => {
                      setShowSuggestions(false);
                      onViewProduct(item);
                    }}
                    className="flex w-full items-center justify-between gap-3 border-b border-[#E4DCCB]/60 px-4 py-2.5 text-left transition-colors last:border-b-0 hover:bg-[#FBF8F1]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#17261F]">{item.name}</p>
                      <p className="truncate text-xs text-[#52635B]">
                        {item.brand} · {item.packSize} · {item.sku}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-[#064E3B] tabular-nums">
                      {formatINR(item.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#E4DCCB] bg-white px-4 text-sm font-medium text-[#17261F] xl:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#064E3B]" />
            <span>{mobileFiltersOpen ? t.hideFilters : t.filtersSort}</span>
          </button>

          <div
            className={`${
              mobileFiltersOpen ? 'grid' : 'hidden'
            } grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 xl:flex xl:items-center`}
          >
            <button
              type="button"
              onClick={() => setOnlySaved((prev) => !prev)}
              className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                onlySaved
                  ? 'border-[#064E3B] bg-[#064E3B] text-white'
                  : 'border-[#E4DCCB] bg-white text-[#17261F] hover:border-[#064E3B]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${onlySaved ? 'fill-white' : ''}`} />
              <span>{t.onlySaved} ({wishlistIds.size})</span>
            </button>

            <select
              value={selectedBrand}
              onChange={(e) => onBrandChange(e.target.value)}
              aria-label="Filter by brand"
              className="h-11 rounded-md border border-[#E4DCCB] bg-white px-3 text-sm text-[#17261F] focus:border-[#064E3B] focus:outline-none"
            >
              <option value="all">{t.allBrands}</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>

            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRangeOption)}
              aria-label="Filter by price range"
              className="h-11 rounded-md border border-[#E4DCCB] bg-white px-3 text-sm text-[#17261F] focus:border-[#064E3B] focus:outline-none"
            >
              <option value="all">{t.allPrices}</option>
              <option value="under_100">Under ₹100</option>
              <option value="100_250">₹100 – ₹250</option>
              <option value="250_500">₹250 – ₹500</option>
              <option value="above_500">Above ₹500</option>
            </select>

            <select
              value={selectedAvailability}
              onChange={(e) => setSelectedAvailability(e.target.value as 'all' | StockStatus)}
              aria-label="Filter by availability"
              className="h-11 rounded-md border border-[#E4DCCB] bg-white px-3 text-sm text-[#17261F] focus:border-[#064E3B] focus:outline-none"
            >
              <option value="all">{t.allAvailability}</option>
              <option value="in_stock">{t.inStock}</option>
              <option value="low_stock">{t.lowStock}</option>
              <option value="out_of_stock">{t.outOfStock}</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-11 rounded-md border border-[#E4DCCB] bg-white px-3 text-sm text-[#17261F] focus:border-[#064E3B] focus:outline-none"
            >
              <option value="featured">{t.sortFeatured}</option>
              <option value="price_asc">{t.sortPriceAsc}</option>
              <option value="price_desc">{t.sortPriceDesc}</option>
              <option value="name_asc">{t.sortNameAsc}</option>
            </select>
          </div>
        </div>

        {/* 18-Category Filter Strip */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategoryId === 'all'}
            onClick={() => onCategoryChange('all')}
            className={`h-9 shrink-0 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedCategoryId === 'all'
                ? 'bg-[#064E3B] text-[#FBF8F1]'
                : 'border border-[#E4DCCB] bg-white text-[#52635B] hover:border-[#064E3B] hover:text-[#064E3B]'
            }`}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            const active = selectedCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(cat.id)}
                className={`h-9 shrink-0 rounded-md px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#064E3B] text-[#FBF8F1]'
                    : 'border border-[#E4DCCB] bg-white text-[#52635B] hover:border-[#064E3B] hover:text-[#064E3B]'
                }`}
              >
                {getLocalizedCategoryName(cat.id, cat.name, language)} ({count})
              </button>
            );
          })}
        </div>

        {/* Results Meta */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#52635B]">
          <p className="tabular-nums">
            {t.showing} <strong className="font-semibold text-[#17261F]">{filteredProducts.length}</strong>{' '}
            {t.of} {products.length} {t.productsLabel}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.resetFilters}</span>
            </button>
          )}
        </div>

        {/* Grid / Loading / No-results */}
        {isLoading ? (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="overflow-hidden rounded-lg border border-[#E4DCCB] bg-white">
                <div className="animate-shimmer aspect-[4/3] w-full bg-[#F2ECE0]" />
                <div className="space-y-3 p-4">
                  <div className="animate-shimmer h-3 w-24 rounded bg-[#F2ECE0]" />
                  <div className="animate-shimmer h-4 w-3/4 rounded bg-[#F2ECE0]" />
                  <div className="animate-shimmer h-8 w-full rounded bg-[#F2ECE0]" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-[#E4DCCB] bg-white px-6 py-16 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F2ECE0] text-[#064E3B]">
              <PackageSearch className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold text-[#17261F]">
              {t.noResults}
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#52635B]">{t.noResultsHint}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTED_KEYWORDS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    handleResetFilters();
                    setSearchQuery(term);
                  }}
                  className="rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-1.5 text-xs font-medium text-[#064E3B] hover:border-[#064E3B] hover:bg-[#EBF3EF]"
                >
                  {term}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-[#064E3B] px-5 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.viewAll}</span>
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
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
        )}

        {/* Recently Viewed Compact Strip */}
        {recentlyViewedProducts.length > 0 && (
          <div className="mt-14 border-t border-[#E4DCCB] pt-10">
            <h2 className="font-display text-2xl font-semibold text-[#17261F]">
              {TRANSLATIONS[language].home.recentlyViewed}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentlyViewedProducts.slice(0, 4).map((product) => (
                <ProductCard
                  key={`recent-${product.id}`}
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
        )}
      </div>
    </div>
  );
}
