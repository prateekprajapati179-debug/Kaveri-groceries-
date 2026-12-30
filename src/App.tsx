import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminView } from './components/admin/AdminView';
import { CatalogueView } from './components/catalogue/CatalogueView';
import { CategoriesView } from './components/catalogue/CategoriesView';
import { CompareModal } from './components/catalogue/CompareModal';
import { FloatingCompareBar } from './components/catalogue/FloatingCompareBar';
import { ProductModal } from './components/catalogue/ProductModal';
import { WishlistDrawer } from './components/catalogue/WishlistDrawer';
import { BackToTop } from './components/common/BackToTop';
import { FloatingWhatsApp } from './components/common/FloatingWhatsApp';
import { NotFoundView } from './components/common/NotFoundView';
import { QrModal } from './components/common/QrModal';
import { ToastContainer } from './components/common/ToastContainer';
import { HomeView } from './components/home/HomeView';
import { AnnouncementBar } from './components/layout/AnnouncementBar';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { StoreInfoView } from './components/store/StoreInfoView';
import { useHashRoute } from './hooks/useHashRoute';
import { TRANSLATIONS } from './i18n/translations';
import { analyticsService } from './services/analyticsService';
import { storageService } from './services/storageService';
import type {
  AnalyticsEvent,
  AnalyticsState,
  Category,
  CustomerEnquiry,
  Language,
  Product,
  PromoBanner,
  SeasonalCampaign,
  StaffSession,
  StockStatus,
  StoreConfig,
  ToastMessage,
} from './types/store';
import { deriveStockStatusFromQty, enrichProductMetadata } from './utils/productMeta';

export default function App() {
  const { route, navigate } = useHashRoute();
  const [storeConfig, setStoreConfig] = useState<StoreConfig>(() => storageService.loadStoreConfig());
  const [categories, setCategories] = useState<Category[]>(() => storageService.loadCategories());
  const [products, setProducts] = useState<Product[]>(() =>
    storageService.loadProducts(storageService.loadStoreConfig().defaultLowStockThreshold)
  );
  const [banners, setBanners] = useState<PromoBanner[]>(() => storageService.loadBanners());
  const [campaigns, setCampaigns] = useState<SeasonalCampaign[]>(() => storageService.loadCampaigns());
  const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>(() => storageService.loadEnquiries());
  const [analytics, setAnalytics] = useState<AnalyticsState>(() => analyticsService.load());
  const [session, setSession] = useState<StaffSession>(() => storageService.loadSession());

  // Customer discovery state (persistent in localStorage)
  const [language, setLanguage] = useState<Language>(() => storageService.loadLanguage());
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    storageService.loadRecentlyViewed()
  );
  const [wishlistIdList, setWishlistIdList] = useState<string[]>(() => storageService.loadWishlist());
  const [compareIdList, setCompareIdList] = useState<string[]>(() =>
    storageService.loadCompareList()
  );

  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [autoFocusSearch, setAutoFocusSearch] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const wishlistIds = useMemo(() => new Set(wishlistIdList), [wishlistIdList]);
  const compareIds = useMemo(() => new Set(compareIdList), [compareIdList]);
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const appendAnalyticsEvent = useCallback((event: AnalyticsEvent | null) => {
    if (!event) return;
    setAnalytics((prev) => ({
      ...prev,
      events: [...prev.events.slice(-1999), event],
    }));
  }, []);

  // Track unique visitor / visit ONCE per browser session (refresh-safe)
  useEffect(() => {
    const evt = analyticsService.recordVisitIfNew(route);
    appendAnalyticsEvent(evt);
  }, []);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => productMap.get(id))
        .filter((p): p is Product => Boolean(p)),
    [recentlyViewedIds, productMap]
  );

  const wishlistProducts = useMemo(
    () =>
      wishlistIdList
        .map((id) => productMap.get(id))
        .filter((p): p is Product => Boolean(p)),
    [wishlistIdList, productMap]
  );

  const compareProducts = useMemo(
    () =>
      compareIdList
        .map((id) => productMap.get(id))
        .filter((p): p is Product => Boolean(p)),
    [compareIdList, productMap]
  );

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Update page title per route
  useEffect(() => {
    const base = storeConfig.storeName;
    if (route === '/') document.title = `${base} – Your Everyday Essentials, All in One Place`;
    else if (route === '/products') document.title = `Products – ${base}`;
    else if (route === '/categories') document.title = `Categories – ${base}`;
    else if (route === '/about') document.title = `About Us – ${base}`;
    else if (route === '/contact') document.title = `Contact & Location – ${base}`;
    else if (route === '/admin') document.title = `Admin & Staff – ${base}`;
    else document.title = `Page Not Found – ${base}`;
  }, [route, storeConfig.storeName]);

  const handleToggleLanguage = useCallback(() => {
    setLanguage((prev) => {
      const next: Language = prev === 'en' ? 'hi' : 'en';
      storageService.saveLanguage(next);
      pushToast(next === 'hi' ? 'भाषा बदली गई: हिंदी' : 'Language switched: English', undefined, 'info');
      return next;
    });
  }, [pushToast]);

  // Real timestamped event tracking handlers
  const recordProductView = useCallback(
    (product: Product) => {
      setActiveProduct(product);
      setRecentlyViewedIds((prev) => {
        const next = [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 12);
        storageService.saveRecentlyViewed(next);
        return next;
      });
      const evt = analyticsService.recordEvent('product_view', {
        productId: product.id,
        productName: product.name,
        productBrand: product.brand,
        productSku: product.sku,
        categoryId: product.categoryId,
        categoryName: categoryMap.get(product.categoryId) ?? 'Grocery',
        pagePath: route,
      });
      appendAnalyticsEvent(evt);
    },
    [appendAnalyticsEvent, categoryMap, route]
  );

  const recordProductEnquiry = useCallback(
    (product: Product) => {
      const evt = analyticsService.recordEvent('whatsapp_click', {
        productId: product.id,
        productName: product.name,
        productBrand: product.brand,
        productSku: product.sku,
        categoryId: product.categoryId,
        categoryName: categoryMap.get(product.categoryId) ?? 'Grocery',
        isOutOfStock: product.availability === 'out_of_stock',
        pagePath: route,
      });
      appendAnalyticsEvent(evt);
    },
    [appendAnalyticsEvent, categoryMap, route]
  );

  const recordContactClick = useCallback(
    (channel: 'whatsapp' | 'phone' | 'directions' | 'form') => {
      const eventType =
        channel === 'whatsapp'
          ? 'whatsapp_click'
          : channel === 'phone'
          ? 'phone_click'
          : channel === 'directions'
          ? 'directions_click'
          : 'form_submit';
      const evt = analyticsService.recordEvent(eventType, { pagePath: route });
      appendAnalyticsEvent(evt);
    },
    [appendAnalyticsEvent, route]
  );

  const recordSearchTerm = useCallback(
    (term: string) => {
      const evt = analyticsService.recordEvent('search_query', {
        searchQuery: term,
        pagePath: '/products',
      });
      appendAnalyticsEvent(evt);
    },
    [appendAnalyticsEvent]
  );

  const recordQrDownload = useCallback(() => {
    const evt = analyticsService.recordEvent('qr_download', { pagePath: route });
    appendAnalyticsEvent(evt);
    pushToast('QR code downloaded', 'PNG image ready to print or share.');
  }, [appendAnalyticsEvent, pushToast, route]);

  // Wishlist handlers
  const handleToggleWishlist = useCallback(
    (product: Product) => {
      setWishlistIdList((prev) => {
        const exists = prev.includes(product.id);
        const next = exists ? prev.filter((id) => id !== product.id) : [product.id, ...prev];
        storageService.saveWishlist(next);
        if (!exists) {
          const evt = analyticsService.recordEvent('wishlist_add', {
            productId: product.id,
            productName: product.name,
            productBrand: product.brand,
            categoryId: product.categoryId,
            categoryName: categoryMap.get(product.categoryId) ?? 'Grocery',
            pagePath: route,
          });
          appendAnalyticsEvent(evt);
          pushToast(TRANSLATIONS[language].product.savedWishlist, product.name, 'success');
        } else {
          pushToast('Removed from wishlist', product.name, 'info');
        }
        return next;
      });
    },
    [appendAnalyticsEvent, categoryMap, language, pushToast, route]
  );

  // Compare handlers
  const handleToggleCompare = useCallback(
    (product: Product) => {
      setCompareIdList((prev) => {
        const exists = prev.includes(product.id);
        if (exists) {
          const next = prev.filter((id) => id !== product.id);
          storageService.saveCompareList(next);
          return next;
        }
        if (prev.length >= 3) {
          pushToast(TRANSLATIONS[language].product.compareLimit, undefined, 'warning');
          return prev;
        }
        const next = [...prev, product.id];
        storageService.saveCompareList(next);
        const evt = analyticsService.recordEvent('compare_add', {
          productId: product.id,
          productName: product.name,
          categoryId: product.categoryId,
          categoryName: categoryMap.get(product.categoryId) ?? 'Grocery',
          pagePath: route,
        });
        appendAnalyticsEvent(evt);
        pushToast('Added to compare', `${next.length}/3 selected`, 'info');
        return next;
      });
    },
    [appendAnalyticsEvent, categoryMap, language, pushToast, route]
  );

  const handleSelectCategory = useCallback(
    (categoryId: string) => {
      setSelectedCategoryId(categoryId);
      setSelectedBrand('all');
      if (categoryId !== 'all') {
        const evt = analyticsService.recordEvent('category_view', {
          categoryId,
          categoryName: categoryMap.get(categoryId) ?? categoryId,
          pagePath: '/products',
        });
        appendAnalyticsEvent(evt);
      }
      navigate('/products');
    },
    [appendAnalyticsEvent, categoryMap, navigate]
  );

  const handleSelectBrand = useCallback(
    (brand: string) => {
      setSelectedCategoryId('all');
      setSelectedBrand(brand);
      navigate('/products');
    },
    [navigate]
  );

  const handleBannerClick = useCallback(
    (banner: PromoBanner) => {
      const evt = analyticsService.recordEvent('banner_click', {
        bannerId: banner.id,
        bannerTitle: banner.title,
        categoryId: banner.targetCategoryId,
        categoryName: banner.targetCategoryId ? categoryMap.get(banner.targetCategoryId) : undefined,
        pagePath: '/',
      });
      appendAnalyticsEvent(evt);
      if (banner.targetBrand) handleSelectBrand(banner.targetBrand);
      else if (banner.targetCategoryId) handleSelectCategory(banner.targetCategoryId);
      else navigate('/products');
    },
    [appendAnalyticsEvent, categoryMap, handleSelectBrand, handleSelectCategory, navigate]
  );

  const handleOpenSearch = useCallback(() => {
    setAutoFocusSearch(true);
    navigate('/products');
  }, [navigate]);

  const handleCopyText = useCallback(
    (text: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(() => pushToast('Copied to clipboard', undefined, 'info'))
          .catch(() => pushToast('Copy unavailable', 'Please copy manually.', 'warning'));
      } else {
        pushToast('Copy unavailable', 'Clipboard access is restricted.', 'warning');
      }
    },
    [pushToast]
  );

  // Admin & Staff CRUD handlers
  const handleSaveProduct = useCallback(
    (product: Product) => {
      const enriched = enrichProductMetadata(product, storeConfig.defaultLowStockThreshold);
      setProducts((prev) => {
        const exists = prev.some((p) => p.id === enriched.id);
        const updated = exists
          ? prev.map((p) => (p.id === enriched.id ? enriched : p))
          : [enriched, ...prev];
        storageService.saveProducts(updated);
        pushToast(
          exists ? 'Product updated' : 'Product added',
          `${enriched.name} (${enriched.sku}) saved in local storage.`
        );
        return updated;
      });
    },
    [storeConfig.defaultLowStockThreshold, pushToast]
  );

  const handleDeleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => {
        const target = prev.find((p) => p.id === productId);
        const updated = prev.filter((p) => p.id !== productId);
        storageService.saveProducts(updated);
        if (target) pushToast('Product deleted', `${target.name} removed from catalogue.`, 'info');
        return updated;
      });
    },
    [pushToast]
  );

  const handleQuickUpdateStock = useCallback(
    (productId: string, status: StockStatus) => {
      setProducts((prev) => {
        const updated = prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                availability: status,
                stockQty: status === 'out_of_stock' ? 0 : p.stockQty,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : p
        );
        storageService.saveProducts(updated);
        return updated;
      });
      pushToast('Availability updated', undefined, 'success');
    },
    [pushToast]
  );

  const handleQuickUpdateQty = useCallback(
    (productId: string, newQty: number, threshold: number) => {
      const status = deriveStockStatusFromQty(newQty, threshold);
      setProducts((prev) => {
        const updated = prev.map((p) =>
          p.id === productId
            ? {
                ...p,
                stockQty: newQty,
                lowStockThreshold: threshold,
                availability: status,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : p
        );
        storageService.saveProducts(updated);
        return updated;
      });
    },
    []
  );

  const handleQuickUpdatePrice = useCallback((productId: string, price: number) => {
    setProducts((prev) => {
      const updated = prev.map((p) =>
        p.id === productId ? { ...p, price, updatedAt: new Date().toISOString().slice(0, 10) } : p
      );
      storageService.saveProducts(updated);
      return updated;
    });
  }, []);

  const handleBulkImportProducts = useCallback(
    (incoming: Product[], added: number, updatedCount: number) => {
      setProducts((prev) => {
        const map = new Map(prev.map((p) => [p.id, p]));
        for (const item of incoming) {
          map.set(item.id, enrichProductMetadata(item, storeConfig.defaultLowStockThreshold));
        }
        const next = Array.from(map.values());
        storageService.saveProducts(next);
        return next;
      });
      pushToast('CSV import complete', `Added ${added} and updated ${updatedCount} product(s).`);
    },
    [storeConfig.defaultLowStockThreshold, pushToast]
  );

  const handleToggleFeatured = useCallback(
    (productId: string) => {
      setProducts((prev) => {
        const updated = prev.map((p) => {
          if (p.id !== productId) return p;
          const next = !(p.isBestSeller || p.isFeatured);
          return { ...p, isFeatured: next, isBestSeller: next };
        });
        storageService.saveProducts(updated);
        return updated;
      });
      pushToast('Homepage popular products updated', undefined, 'info');
    },
    [pushToast]
  );

  const handleAddCategory = useCallback(
    (category: Category) => {
      setCategories((prev) => {
        const updated = [...prev, category];
        storageService.saveCategories(updated);
        return updated;
      });
      pushToast('Category added', `"${category.name}" is now live.`);
    },
    [pushToast]
  );

  const handleRenameCategory = useCallback(
    (categoryId: string, name: string, description: string) => {
      setCategories((prev) => {
        const updated = prev.map((c) => (c.id === categoryId ? { ...c, name, description } : c));
        storageService.saveCategories(updated);
        return updated;
      });
      pushToast('Category updated', `Saved changes to "${name}".`);
    },
    [pushToast]
  );

  const handleDeleteCategory = useCallback(
    (categoryId: string) => {
      setCategories((prev) => {
        const updated = prev.filter((c) => c.id !== categoryId);
        storageService.saveCategories(updated);
        return updated;
      });
      if (selectedCategoryId === categoryId) setSelectedCategoryId('all');
      pushToast('Category removed', undefined, 'info');
    },
    [selectedCategoryId, pushToast]
  );

  const handleSaveBanners = useCallback((next: PromoBanner[]) => {
    setBanners(next);
    storageService.saveBanners(next);
  }, []);

  const handleSaveCampaigns = useCallback((next: SeasonalCampaign[]) => {
    setCampaigns(next);
    storageService.saveCampaigns(next);
  }, []);

  const handleSaveStoreConfig = useCallback(
    (nextConfig: StoreConfig) => {
      setStoreConfig(nextConfig);
      storageService.saveStoreConfig(nextConfig);
      pushToast('Store profile saved', 'Updated across header, homepage, QR code, and footer.');
    },
    [pushToast]
  );

  const handleSubmitEnquiry = useCallback(
    (payload: Omit<CustomerEnquiry, 'id' | 'createdAt'>) => {
      const record: CustomerEnquiry = {
        ...payload,
        id: `enq-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setEnquiries((prev) => {
        const updated = [record, ...prev];
        storageService.saveEnquiries(updated);
        return updated;
      });
      pushToast('Enquiry recorded', 'Saved in the local Admin Panel.');
    },
    [pushToast]
  );

  const handleClearAnalytics = useCallback(() => {
    setAnalytics(analyticsService.clear());
    pushToast('Analytics log cleared', 'Removed all locally recorded events.', 'info');
  }, [pushToast]);

  const handleResetDemo = useCallback(() => {
    const fresh = storageService.resetAllDemoData();
    setProducts(fresh.products);
    setCategories(fresh.categories);
    setStoreConfig(fresh.storeConfig);
    setBanners(fresh.banners);
    setCampaigns(fresh.campaigns);
    setEnquiries([]);
    setSelectedCategoryId('all');
    setSelectedBrand('all');
    pushToast('Catalogue data reset', 'Restored 54 products, 18 categories, offers, and campaigns.', 'info');
  }, [pushToast]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF8F1] text-[#17261F]">
      {storeConfig.showAnnouncement && announcementVisible && (
        <AnnouncementBar
          text={storeConfig.announcementText}
          onDismiss={() => setAnnouncementVisible(false)}
        />
      )}

      <Header
        store={storeConfig}
        activeRoute={route}
        language={language}
        wishlistCount={wishlistIdList.length}
        onToggleLanguage={handleToggleLanguage}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenQr={() => setQrOpen(true)}
        onNavigate={navigate}
        onOpenSearch={handleOpenSearch}
        onContactClick={recordContactClick}
      />

      <main className="flex-1">
        {route === '/' && (
          <HomeView
            store={storeConfig}
            categories={categories}
            products={products}
            recentlyViewedProducts={recentlyViewedProducts}
            banners={banners}
            campaigns={campaigns}
            language={language}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onClearRecentlyViewed={() => {
              setRecentlyViewedIds([]);
              storageService.saveRecentlyViewed([]);
            }}
            onBannerClick={handleBannerClick}
            onOpenQr={() => setQrOpen(true)}
            onNavigate={navigate}
            onSelectCategory={handleSelectCategory}
            onSelectBrand={handleSelectBrand}
            onViewProduct={recordProductView}
            onEnquireProduct={recordProductEnquiry}
            onContactClick={recordContactClick}
          />
        )}

        {route === '/products' && (
          <CatalogueView
            store={storeConfig}
            categories={categories}
            products={products}
            recentlyViewedProducts={recentlyViewedProducts}
            selectedCategoryId={selectedCategoryId}
            selectedBrand={selectedBrand}
            language={language}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            autoFocusSearch={autoFocusSearch}
            onSearchFocusedDone={() => setAutoFocusSearch(false)}
            onCategoryChange={(catId) => {
              setSelectedCategoryId(catId);
              if (catId !== 'all') {
                const evt = analyticsService.recordEvent('category_view', {
                  categoryId: catId,
                  categoryName: categoryMap.get(catId) ?? catId,
                  pagePath: '/products',
                });
                appendAnalyticsEvent(evt);
              }
            }}
            onBrandChange={setSelectedBrand}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
            onViewProduct={recordProductView}
            onEnquireProduct={recordProductEnquiry}
            onSearchRecorded={recordSearchTerm}
          />
        )}

        {route === '/categories' && (
          <CategoriesView
            categories={categories}
            products={products}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {route === '/about' && (
          <StoreInfoView
            store={storeConfig}
            language={language}
            mode="about"
            onSubmitEnquiry={handleSubmitEnquiry}
            onContactClick={recordContactClick}
            onQrDownload={recordQrDownload}
            onCopyUrl={handleCopyText}
          />
        )}

        {route === '/contact' && (
          <StoreInfoView
            store={storeConfig}
            language={language}
            mode="contact"
            onSubmitEnquiry={handleSubmitEnquiry}
            onContactClick={recordContactClick}
            onQrDownload={recordQrDownload}
            onCopyUrl={handleCopyText}
          />
        )}

        {route === '/admin' && (
          <AdminView
            session={session}
            onLogin={(nextSession) => {
              setSession(nextSession);
              storageService.saveSession(nextSession);
              pushToast(`Signed in as ${nextSession.displayName}`, 'Local browser RBAC demo mode.', 'info');
            }}
            onLogout={() => {
              const cleared: StaffSession = {
                authenticated: false,
                username: '',
                displayName: '',
                role: 'staff',
                loggedInAt: '',
              };
              setSession(cleared);
              storageService.clearSession();
              pushToast('Signed out', undefined, 'info');
            }}
            store={storeConfig}
            categories={categories}
            products={products}
            banners={banners}
            campaigns={campaigns}
            enquiries={enquiries}
            analytics={analytics}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onQuickUpdateStock={handleQuickUpdateStock}
            onQuickUpdateQty={handleQuickUpdateQty}
            onQuickUpdatePrice={handleQuickUpdatePrice}
            onBulkImportProducts={handleBulkImportProducts}
            onToggleFeatured={handleToggleFeatured}
            onAddCategory={handleAddCategory}
            onRenameCategory={handleRenameCategory}
            onDeleteCategory={handleDeleteCategory}
            onSaveBanners={handleSaveBanners}
            onSaveCampaigns={handleSaveCampaigns}
            onSaveStoreConfig={handleSaveStoreConfig}
            onQrDownload={recordQrDownload}
            onCopyText={handleCopyText}
            onResetAnalytics={handleClearAnalytics}
            onResetDemo={handleResetDemo}
            onNotify={pushToast}
          />
        )}

        {route === '/404' && <NotFoundView onNavigate={navigate} />}
      </main>

      <Footer
        store={storeConfig}
        categories={categories}
        language={language}
        onNavigate={navigate}
        onSelectCategory={handleSelectCategory}
        onContactClick={recordContactClick}
      />

      {route !== '/admin' && (
        <>
          <FloatingCompareBar
            products={compareProducts}
            language={language}
            onOpenCompare={() => setCompareOpen(true)}
            onClear={() => {
              setCompareIdList([]);
              storageService.saveCompareList([]);
            }}
          />
          <BackToTop />
          <FloatingWhatsApp
            store={storeConfig}
            onContactClick={() => recordContactClick('whatsapp')}
          />
        </>
      )}

      <ProductModal
        product={activeProduct}
        categories={categories}
        allProducts={products}
        store={storeConfig}
        language={language}
        isWishlisted={activeProduct ? wishlistIds.has(activeProduct.id) : false}
        isCompared={activeProduct ? compareIds.has(activeProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onClose={() => setActiveProduct(null)}
        onSelectRelated={recordProductView}
        onCopyDetails={handleCopyText}
        onEnquireClick={recordProductEnquiry}
        onContactClick={recordContactClick}
      />

      <WishlistDrawer
        open={wishlistOpen}
        products={wishlistProducts}
        categories={categories}
        store={storeConfig}
        language={language}
        onClose={() => setWishlistOpen(false)}
        onViewProduct={recordProductView}
        onRemove={(id) => {
          const next = wishlistIdList.filter((item) => item !== id);
          setWishlistIdList(next);
          storageService.saveWishlist(next);
        }}
        onClearAll={() => {
          setWishlistIdList([]);
          storageService.saveWishlist([]);
          pushToast('Wishlist cleared', undefined, 'info');
        }}
        onEnquireProduct={recordProductEnquiry}
      />

      <CompareModal
        open={compareOpen}
        products={compareProducts}
        store={storeConfig}
        language={language}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          const next = compareIdList.filter((item) => item !== id);
          setCompareIdList(next);
          storageService.saveCompareList(next);
        }}
        onClearAll={() => {
          setCompareIdList([]);
          storageService.saveCompareList([]);
        }}
        onEnquireProduct={recordProductEnquiry}
      />

      <QrModal
        open={qrOpen}
        store={storeConfig}
        language={language}
        onClose={() => setQrOpen(false)}
        onDownload={recordQrDownload}
        onCopy={handleCopyText}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
