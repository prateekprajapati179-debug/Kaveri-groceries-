import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  BarChart3,
  Database,
  Edit3,
  FileSpreadsheet,
  FolderPlus,
  ImagePlus,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Package,
  PackageMinus,
  Plus,
  QrCode,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Store,
  Trash2,
} from 'lucide-react';
import { STAPLES_IMAGE } from '../../data/categories';
import { inspectBackendConfig } from '../../services/integrationAdapters';
import type {
  AnalyticsState,
  Category,
  CustomerEnquiry,
  Product,
  PromoBanner,
  SeasonalCampaign,
  StaffSession,
  StockStatus,
  StoreConfig,
  UserRole,
} from '../../types/store';
import {
  deriveStockStatusFromQty,
  getEffectiveStockQty,
  getEffectiveThreshold,
} from '../../utils/productMeta';
import { formatINR, getStockClass, getStockLabel } from '../../utils/whatsapp';
import { ProductVisual } from '../common/ProductVisual';
import { QrCodeCard } from '../common/QrCodeCard';
import { AnalyticsDashboardPanel } from './AnalyticsDashboardPanel';
import { CsvImportExportPanel } from './CsvImportExportPanel';
import { LowStockAlertsPanel } from './LowStockAlertsPanel';
import { OffersCampaignsPanel } from './OffersCampaignsPanel';
import { ProductFormModal } from './ProductFormModal';

type AdminTab =
  | 'overview'
  | 'products'
  | 'alerts'
  | 'categories'
  | 'offers'
  | 'csv'
  | 'analytics'
  | 'qr'
  | 'featured'
  | 'settings'
  | 'integrations';

interface AdminViewProps {
  session: StaffSession;
  onLogin: (session: StaffSession) => void;
  onLogout: () => void;
  store: StoreConfig;
  categories: Category[];
  products: Product[];
  banners: PromoBanner[];
  campaigns: SeasonalCampaign[];
  enquiries: CustomerEnquiry[];
  analytics: AnalyticsState;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onQuickUpdateStock: (productId: string, status: StockStatus) => void;
  onQuickUpdateQty: (productId: string, newQty: number, threshold: number) => void;
  onQuickUpdatePrice: (productId: string, price: number) => void;
  onBulkImportProducts: (rows: Product[], added: number, updated: number) => void;
  onToggleFeatured: (productId: string) => void;
  onAddCategory: (category: Category) => void;
  onRenameCategory: (categoryId: string, name: string, description: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onSaveBanners: (banners: PromoBanner[]) => void;
  onSaveCampaigns: (campaigns: SeasonalCampaign[]) => void;
  onSaveStoreConfig: (config: StoreConfig) => void;
  onQrDownload: () => void;
  onCopyText: (text: string) => void;
  onResetAnalytics: () => void;
  onResetDemo: () => void;
  onNotify: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

const DEMO_ACCOUNTS: { username: string; pass: string; role: UserRole; displayName: string }[] = [
  { username: 'admin', pass: 'demo123', role: 'admin', displayName: 'Store Owner (Admin)' },
  { username: 'staff', pass: 'staff123', role: 'staff', displayName: 'Counter Staff' },
];

export function AdminView({
  session,
  onLogin,
  onLogout,
  store,
  categories,
  products,
  banners,
  campaigns,
  enquiries,
  analytics,
  onSaveProduct,
  onDeleteProduct,
  onQuickUpdateStock,
  onQuickUpdateQty,
  onQuickUpdatePrice,
  onBulkImportProducts,
  onToggleFeatured,
  onAddCategory,
  onRenameCategory,
  onDeleteCategory,
  onSaveBanners,
  onSaveCampaigns,
  onSaveStoreConfig,
  onQrDownload,
  onCopyText,
  onResetAnalytics,
  onResetDemo,
  onNotify,
}: AdminViewProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('demo123');
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [productSearch, setProductSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState('');
  const [editCatDesc, setEditCatDesc] = useState('');

  const [storeDraft, setStoreDraft] = useState<StoreConfig>(store);

  const isAdmin = session.role === 'admin';
  const backendStatus = useMemo(() => inspectBackendConfig(), []);
  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const totalProducts = products.length;
  const availableCount = products.filter((p) => p.availability === 'in_stock').length;
  const outOfStockCount = products.filter((p) => p.availability === 'out_of_stock').length;
  const featuredCount = products.filter((p) => p.isFeatured || p.isBestSeller).length;
  const alertCount = useMemo(() => {
    return products.filter((p) => {
      const qty = getEffectiveStockQty(p);
      const th = getEffectiveThreshold(p, store.defaultLowStockThreshold);
      return p.availability !== 'in_stock' || qty <= th;
    }).length;
  }, [products, store.defaultLowStockThreshold]);

  const recentlyUpdated = useMemo(
    () => [...products].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5),
    [products]
  );

  const filteredAdminProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.sku ?? '').toLowerCase().includes(q) ||
        (p.barcode ?? '').toLowerCase().includes(q) ||
        (categoryMap.get(p.categoryId) ?? '').toLowerCase().includes(q)
    );
  }, [products, productSearch, categoryMap]);

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    const account = DEMO_ACCOUNTS.find(
      (a) => a.username === username.trim().toLowerCase() && a.pass === password
    );
    if (!account) {
      setLoginError('Use demo accounts: admin / demo123 (Full Access) or staff / staff123 (Staff Ops).');
      return;
    }
    setLoginError('');
    setStoreDraft(store);
    onLogin({
      authenticated: true,
      username: account.username,
      displayName: account.displayName,
      role: account.role,
      loggedInAt: new Date().toISOString(),
    });
  };

  const handleLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Invalid image', 'Upload a PNG, JPG, SVG, or WebP logo file.', 'warning');
      return;
    }
    if (file.size > 500_000) {
      onNotify('Logo too large', 'Choose an image smaller than 500 KB for local demo mode.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setStoreDraft((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCategorySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    if (newCatName.trim().length < 2) {
      onNotify('Category name required', 'Enter at least 2 characters.', 'warning');
      return;
    }
    const slug = newCatName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    onAddCategory({
      id: `cat-${Date.now()}`,
      slug,
      name: newCatName.trim(),
      description: newCatDesc.trim() || 'Everyday store essentials in this aisle.',
      iconName: 'Package',
      groupImage: STAPLES_IMAGE,
      accentColor: '#064E3B',
      featured: false,
    });
    setNewCatName('');
    setNewCatDesc('');
  };

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: `Products (${totalProducts})`, icon: Package },
    { id: 'alerts', label: 'Stock Alerts', icon: PackageMinus, badge: alertCount },
    { id: 'categories', label: `Categories (${categories.length})`, icon: FolderPlus },
    { id: 'offers', label: 'Offers & Campaigns', icon: Megaphone },
    { id: 'csv', label: 'CSV Import / Export', icon: FileSpreadsheet },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'qr', label: 'Store QR Code', icon: QrCode },
    { id: 'featured', label: `Featured (${featuredCount})`, icon: Star },
    { id: 'settings', label: 'Store Profile', icon: Settings },
    { id: 'integrations', label: 'Integrations', icon: Database },
  ];

  const shareUrl =
    store.catalogueShareUrl?.trim() ||
    `${window.location.origin}${window.location.pathname}#/products`;

  // Role-Based Demo Login Gate
  if (!session.authenticated) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center bg-[#FBF8F1] px-4 py-12">
        <div className="w-full max-w-md rounded-xl border border-[#E4DCCB] bg-white p-7 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#EBF3EF] text-[#064E3B]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#064E3B]">
                Store Operations Login
              </h1>
              <p className="text-xs text-[#52635B]">Role-based demo (Admin & Staff)</p>
            </div>
          </div>

          <div className="mt-5 rounded-md border border-[#B48A3E]/35 bg-[#F6EFD9]/70 px-3.5 py-3 text-xs leading-relaxed text-[#17261F]">
            <strong className="font-semibold">Honest Demo Authentication Notice:</strong> This gate runs locally in your browser to demonstrate role-based permissions. Connect Firebase Auth or Supabase Auth via <code className="font-mono">src/services/integrationAdapters.ts</code> for production security.
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setUsername('admin');
                setPassword('demo123');
                setLoginError('');
              }}
              className="rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-2 text-left text-xs hover:border-[#064E3B]"
            >
              <p className="font-semibold text-[#064E3B]">Admin Role</p>
              <p className="font-mono text-[11px] text-[#52635B]">admin / demo123</p>
            </button>
            <button
              type="button"
              onClick={() => {
                setUsername('staff');
                setPassword('staff123');
                setLoginError('');
              }}
              className="rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-2 text-left text-xs hover:border-[#064E3B]"
            >
              <p className="font-semibold text-[#17261F]">Staff Role</p>
              <p className="font-mono text-[11px] text-[#52635B]">staff / staff123</p>
            </button>
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-user" className="block text-xs font-semibold text-[#17261F]">
                Demo Username
              </label>
              <input
                id="admin-user"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3.5 text-sm focus:border-[#064E3B] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#17261F]">
                Demo Password
              </label>
              <input
                id="admin-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3.5 text-sm focus:border-[#064E3B] focus:bg-white focus:outline-none"
              />
            </div>
            {loginError && <p className="text-xs font-medium text-[#991B1B]">{loginError}</p>}
            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center rounded-md bg-[#064E3B] text-sm font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46]"
            >
              Enter Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-[#FBF8F1]">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#E4DCCB] bg-white px-4 py-6 lg:block">
          <div className="px-3">
            <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
              Operations Console
            </p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded bg-[#EBF3EF] px-2.5 py-1 text-[11px] font-semibold text-[#064E3B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{session.displayName}</span>
            </div>
          </div>

          <nav className="mt-5 space-y-1" aria-label="Admin navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'settings') setStoreDraft(store);
                  }}
                  className={`flex h-10 w-full items-center justify-between gap-2 rounded-md px-3 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#064E3B] text-[#FBF8F1]'
                      : 'text-[#52635B] hover:bg-[#F2ECE0] hover:text-[#17261F]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
                        active ? 'bg-[#D1B26D] text-[#17261F]' : 'bg-[#FEF2F2] text-[#991B1B]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-7 space-y-2 border-t border-[#E4DCCB] pt-5">
            {isAdmin && (
              <button
                type="button"
                onClick={onResetDemo}
                className="flex h-9 w-full items-center gap-2 rounded-md border border-[#E4DCCB] px-3 text-xs font-medium text-[#17261F] hover:bg-[#F2ECE0]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo Data</span>
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="flex h-9 w-full items-center gap-2 rounded-md border border-[#E4DCCB] px-3 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1 px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 border-b border-[#E4DCCB] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-semibold text-[#064E3B] sm:text-3xl">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h1>
              <p className="mt-0.5 text-xs text-[#52635B]">
                Signed in as <strong>{session.role.toUpperCase()}</strong> (Demo RBAC) · Local browser storage mode
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setModalOpen(true);
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#064E3B] px-4 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46]"
                >
                  <Plus className="h-4 w-4 text-[#D1B26D]" />
                  <span>Add Product</span>
                </button>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#E4DCCB] bg-white px-3 text-xs font-semibold text-[#52635B] lg:hidden"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Exit</span>
              </button>
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none lg:hidden">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id === 'settings') setStoreDraft(store);
                  }}
                  className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-3 text-xs font-semibold whitespace-nowrap ${
                    active
                      ? 'bg-[#064E3B] text-[#FBF8F1]'
                      : 'border border-[#E4DCCB] bg-white text-[#52635B]'
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="mt-6 space-y-6">
              {!isAdmin && (
                <div className="rounded-lg border border-[#B48A3E]/40 bg-[#F6EFD9]/75 px-4 py-3 text-xs text-[#17261F]">
                  <strong>Staff Permissions Active:</strong> You can update product prices, stock quantities, and availability, view alerts, and export CSV sheets. Adding/deleting products, editing banners/campaigns, bulk CSV import, and store settings require the Admin role.
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: 'Total Products', value: totalProducts, note: 'Catalogued items' },
                  { label: 'In Stock', value: availableCount, note: 'Ready on shelf' },
                  { label: 'Stock Alerts', value: alertCount, note: `Out: ${outOfStockCount}` },
                  { label: 'Active Banners', value: banners.filter((b) => b.active).length, note: `${campaigns.filter((c) => c.active).length} campaign on` },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-[#E4DCCB] bg-white p-5">
                    <p className="text-xs font-medium text-[#52635B]">{stat.label}</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-[#064E3B] tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-[#52635B]">{stat.note}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-[#17261F]">
                      Recently Updated Products
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-semibold text-[#064E3B] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  <div className="mt-4 divide-y divide-[#E4DCCB]">
                    {recentlyUpdated.map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-3 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded border border-[#E4DCCB] bg-white">
                            <ProductVisual product={p} size="thumb" className="h-full w-full" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#17261F]">{p.name}</p>
                            <p className="text-xs text-[#52635B]">
                              <span className="font-mono">{p.sku}</span> · {formatINR(p.price)} · Qty {getEffectiveStockQty(p)}
                            </p>
                          </div>
                        </div>
                        <span className={`shrink-0 text-xs font-medium ${getStockClass(p.availability)}`}>
                          {getStockLabel(p.availability)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-5">
                  <h2 className="font-display text-lg font-semibold text-[#17261F]">
                    Recent Store Enquiries
                  </h2>
                  <div className="mt-4 divide-y divide-[#E4DCCB]">
                    {enquiries.length === 0 ? (
                      <p className="py-6 text-xs text-[#52635B]">
                        No form enquiries submitted in this session yet. Submit one from the Contact page to see it here.
                      </p>
                    ) : (
                      enquiries.slice(0, 5).map((enq) => (
                        <div key={enq.id} className="py-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-sm font-semibold text-[#17261F]">{enq.name}</p>
                            <span className="font-mono text-[11px] text-[#52635B] tabular-nums">{enq.phone}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#52635B]">{enq.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="mt-6 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative max-w-md flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#52635B]" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search by name, brand, SKU, barcode, or category..."
                    className="h-10 w-full rounded-md border border-[#E4DCCB] bg-white pr-3 pl-9 text-sm focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
                <p className="text-xs text-[#52635B] tabular-nums">
                  {filteredAdminProducts.length} items
                </p>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E4DCCB] bg-white">
                <table className="w-full min-w-[880px] text-left text-sm">
                  <thead className="border-b border-[#E4DCCB] bg-[#F2ECE0]/70 text-xs font-semibold text-[#17261F]">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">SKU / Barcode</th>
                      <th className="px-4 py-3">Price (₹)</th>
                      <th className="px-4 py-3">Qty</th>
                      <th className="px-4 py-3">Availability</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4DCCB]/80">
                    {filteredAdminProducts.map((product) => {
                      const qty = getEffectiveStockQty(product);
                      const threshold = getEffectiveThreshold(product, store.defaultLowStockThreshold);
                      return (
                        <tr key={product.id} className="hover:bg-[#FBF8F1]/70">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 shrink-0 overflow-hidden rounded border border-[#E4DCCB] bg-white">
                                <ProductVisual product={product} size="thumb" className="h-full w-full" />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-[#17261F]">{product.name}</p>
                                <p className="text-xs text-[#52635B]">
                                  {product.brand} · {product.packSize} · {categoryMap.get(product.categoryId)}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px] text-[#52635B]">
                            <div>{product.sku}</div>
                            <div className="opacity-75">{product.barcode}</div>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="1"
                              aria-label={`Price for ${product.name}`}
                              value={product.price}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                if (Number.isFinite(val) && val > 0) onQuickUpdatePrice(product.id, val);
                              }}
                              className="h-8 w-20 rounded border border-[#E4DCCB] bg-white px-2 font-mono text-xs tabular-nums focus:border-[#064E3B] focus:outline-none"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="0"
                              aria-label={`Quantity for ${product.name}`}
                              value={qty}
                              onChange={(e) => {
                                const nextQty = Math.max(0, Math.floor(Number(e.target.value) || 0));
                                onQuickUpdateQty(product.id, nextQty, threshold);
                              }}
                              className="h-8 w-16 rounded border border-[#E4DCCB] bg-white px-2 font-mono text-xs tabular-nums focus:border-[#064E3B] focus:outline-none"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <select
                              aria-label={`Stock status for ${product.name}`}
                              value={product.availability}
                              onChange={(e) => onQuickUpdateStock(product.id, e.target.value as StockStatus)}
                              className={`h-8 rounded border border-[#E4DCCB] bg-white px-2 text-xs font-medium focus:border-[#064E3B] focus:outline-none ${getStockClass(product.availability)}`}
                            >
                              <option value="in_stock">In Stock</option>
                              <option value="low_stock">Limited Stock</option>
                              <option value="out_of_stock">Out of Stock</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              {isAdmin ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingProduct(product);
                                      setModalOpen(true);
                                    }}
                                    className="inline-flex h-8 items-center gap-1 rounded border border-[#E4DCCB] bg-white px-2.5 text-xs font-medium text-[#17261F] hover:border-[#064E3B]"
                                  >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteTarget(product)}
                                    className="inline-flex h-8 items-center gap-1 rounded border border-[#E4DCCB] bg-white px-2.5 text-xs font-medium text-[#991B1B] hover:border-[#991B1B] hover:bg-[#FEF2F2]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Delete</span>
                                  </button>
                                </>
                              ) : (
                                <span className="text-[11px] text-[#52635B]">Quick edit only</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* LOW-STOCK ALERTS */}
          {activeTab === 'alerts' && (
            <LowStockAlertsPanel
              products={products}
              categories={categories}
              defaultThreshold={store.defaultLowStockThreshold}
              canEditThreshold={isAdmin}
              onUpdateDefaultThreshold={(threshold) => {
                const updatedConfig = { ...store, defaultLowStockThreshold: threshold };
                onSaveStoreConfig(updatedConfig);
                setStoreDraft(updatedConfig);
              }}
              onAdjustStock={(productId, newQty, threshold) => {
                onQuickUpdateQty(productId, newQty, threshold);
                onNotify('Stock updated', `Quantity set to ${newQty} (${getStockLabel(deriveStockStatusFromQty(newQty, threshold))}).`);
              }}
              onCopyRestockList={onCopyText}
            />
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddCategorySubmit}
                className="h-fit rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-4"
              >
                <h2 className="font-display text-lg font-semibold text-[#17261F]">Create Category</h2>
                {!isAdmin && (
                  <p className="mt-1 text-xs text-[#9A6B16]">Admin role required to modify categories.</p>
                )}
                <div className="mt-4 space-y-3.5">
                  <input
                    type="text"
                    disabled={!isAdmin}
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g., Festive Packs"
                    className="h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm disabled:opacity-60"
                  />
                  <textarea
                    rows={3}
                    disabled={!isAdmin}
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short description..."
                    className="w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-2 text-sm disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!isAdmin}
                    className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-[#064E3B] text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46] disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4 text-[#D1B26D]" />
                    <span>Add Category</span>
                  </button>
                </div>
              </form>

              <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-8">
                <h2 className="font-display text-lg font-semibold text-[#17261F]">
                  Manage Categories ({categories.length})
                </h2>
                <div className="mt-4 divide-y divide-[#E4DCCB]">
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.categoryId === cat.id).length;
                    const isEditing = editingCatId === cat.id;
                    return (
                      <div key={cat.id} className="py-3">
                        {isEditing ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              value={editCatName}
                              onChange={(e) => setEditCatName(e.target.value)}
                              className="h-9 w-full rounded border border-[#E4DCCB] px-3 text-sm"
                            />
                            <input
                              type="text"
                              value={editCatDesc}
                              onChange={(e) => setEditCatDesc(e.target.value)}
                              className="h-9 w-full rounded border border-[#E4DCCB] px-3 text-xs"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  if (editCatName.trim().length >= 2) {
                                    onRenameCategory(cat.id, editCatName.trim(), editCatDesc.trim());
                                    setEditingCatId(null);
                                  }
                                }}
                                className="rounded bg-[#064E3B] px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingCatId(null)}
                                className="rounded border border-[#E4DCCB] px-3 py-1.5 text-xs font-medium text-[#52635B]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-[#17261F]">
                                {cat.name}{' '}
                                <span className="text-xs font-normal text-[#52635B] tabular-nums">
                                  · {count} items
                                </span>
                              </p>
                              <p className="truncate text-xs text-[#52635B]">{cat.description}</p>
                            </div>
                            {isAdmin && (
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCatId(cat.id);
                                    setEditCatName(cat.name);
                                    setEditCatDesc(cat.description);
                                  }}
                                  className="rounded border border-[#E4DCCB] px-2.5 py-1 text-xs font-medium text-[#17261F] hover:border-[#064E3B]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (count > 0) {
                                      onNotify('Category not empty', `Move or delete the ${count} product(s) inside "${cat.name}" first.`, 'warning');
                                      return;
                                    }
                                    onDeleteCategory(cat.id);
                                  }}
                                  className="rounded border border-[#E4DCCB] px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:border-[#991B1B]"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* OFFERS & CAMPAIGNS */}
          {activeTab === 'offers' && (
            <OffersCampaignsPanel
              banners={banners}
              campaigns={campaigns}
              categories={categories}
              products={products}
              canManage={isAdmin}
              onSaveBanners={onSaveBanners}
              onSaveCampaigns={onSaveCampaigns}
              onNotify={onNotify}
            />
          )}

          {/* CSV IMPORT / EXPORT */}
          {activeTab === 'csv' && (
            <CsvImportExportPanel
              products={products}
              categories={categories}
              defaultThreshold={store.defaultLowStockThreshold}
              canImport={isAdmin}
              onApplyImport={onBulkImportProducts}
              onNotify={onNotify}
            />
          )}

          {/* REAL EVENT-BACKED ANALYTICS */}
          {activeTab === 'analytics' && (
            <AnalyticsDashboardPanel
              analytics={analytics}
              canClear={isAdmin}
              onClearEvents={onResetAnalytics}
              onGoToIntegrations={() => setActiveTab('integrations')}
            />
          )}

          {/* QR CODE TAB */}
          {activeTab === 'qr' && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <QrCodeCard
                  url={shareUrl}
                  storeName={store.storeName}
                  size={230}
                  onDownload={onQrDownload}
                  onCopy={onCopyText}
                />
              </div>
              <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-7">
                <h2 className="font-display text-xl font-semibold text-[#17261F]">
                  Print & Share Your Digital Catalogue
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#52635B]">
                  Customers scanning this QR code land directly on your live product catalogue so they can check prices, Hindi/English product names, pack sizes, and WhatsApp availability from their phone.
                </p>
                <div className="mt-5">
                  <label htmlFor="qr-url-input" className="block text-xs font-semibold text-[#17261F]">
                    Custom Share URL (optional)
                  </label>
                  <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                    <input
                      id="qr-url-input"
                      type="url"
                      disabled={!isAdmin}
                      value={storeDraft.catalogueShareUrl}
                      onChange={(e) => setStoreDraft({ ...storeDraft, catalogueShareUrl: e.target.value })}
                      placeholder={shareUrl}
                      className="h-10 flex-1 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-xs disabled:opacity-60"
                    />
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => onSaveStoreConfig(storeDraft)}
                        className="h-10 rounded-md bg-[#064E3B] px-4 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46]"
                      >
                        Save URL
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* FEATURED */}
          {activeTab === 'featured' && (
            <div className="mt-6 rounded-xl border border-[#E4DCCB] bg-white p-6">
              <h2 className="font-display text-lg font-semibold text-[#17261F]">
                Homepage Popular Products Selection
              </h2>
              <p className="mt-1 text-xs text-[#52635B]">
                Select which items appear in the Popular Products grid on the homepage (up to 8 shown).
              </p>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => {
                  const featured = product.isBestSeller || product.isFeatured;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      disabled={!isAdmin}
                      onClick={() => onToggleFeatured(product.id)}
                      className={`flex items-center justify-between gap-3 rounded-lg border p-3.5 text-left transition-colors disabled:opacity-70 ${
                        featured
                          ? 'border-[#064E3B] bg-[#EBF3EF]/70'
                          : 'border-[#E4DCCB] bg-[#FBF8F1] hover:border-[#064E3B]/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#17261F]">{product.name}</p>
                        <p className="text-xs text-[#52635B] tabular-nums">
                          {product.brand} · {formatINR(product.price)}
                        </p>
                      </div>
                      <Star
                        className={`h-4.5 w-4.5 shrink-0 ${
                          featured ? 'fill-[#B48A3E] text-[#B48A3E]' : 'text-[#52635B]/50'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* COMPLETE DIGITAL STORE PROFILE */}
          {activeTab === 'settings' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!isAdmin) return;
                onSaveStoreConfig(storeDraft);
              }}
              className="mt-6 rounded-xl border border-[#E4DCCB] bg-white p-6 sm:p-8"
            >
              <div className="flex items-center gap-2.5">
                <Store className="h-5 w-5 text-[#064E3B]" />
                <h2 className="font-display text-xl font-semibold text-[#17261F]">
                  Complete Digital Store Profile
                </h2>
              </div>
              {!isAdmin && (
                <div className="mt-4 rounded-md border border-[#B48A3E]/40 bg-[#F6EFD9]/75 px-3.5 py-2.5 text-xs text-[#17261F]">
                  <strong>Read-Only View:</strong> Only Admin accounts can modify the digital store profile.
                </div>
              )}

              {/* Logo Upload */}
              <div className="mt-6 flex flex-wrap items-center gap-4 border-b border-[#E4DCCB] pb-6">
                <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-[#E4DCCB] bg-[#FBF8F1]">
                  {storeDraft.logoUrl ? (
                    <img src={storeDraft.logoUrl} alt="Store logo preview" className="h-full w-full object-contain p-1" />
                  ) : (
                    <span className="font-display text-xl font-semibold text-[#064E3B]">
                      {storeDraft.shortName.slice(0, 1)}
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#17261F]">Custom Store Logo</p>
                  <div className="flex flex-wrap gap-2">
                    <label className={`inline-flex h-9 items-center gap-1.5 rounded-md border border-[#064E3B]/40 bg-white px-3 text-xs font-semibold text-[#064E3B] ${isAdmin ? 'cursor-pointer hover:bg-[#EBF3EF]' : 'opacity-50'}`}>
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Upload Logo</span>
                      <input type="file" accept="image/*" disabled={!isAdmin} onChange={handleLogoUpload} className="sr-only" />
                    </label>
                    {storeDraft.logoUrl && isAdmin && (
                      <button
                        type="button"
                        onClick={() => setStoreDraft({ ...storeDraft, logoUrl: '' })}
                        className="h-9 rounded-md border border-[#E4DCCB] px-3 text-xs font-medium text-[#991B1B]"
                      >
                        Use Text Emblem
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <fieldset disabled={!isAdmin} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 disabled:opacity-75">
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Full Store Name</label>
                  <input type="text" value={storeDraft.storeName} onChange={(e) => setStoreDraft({ ...storeDraft, storeName: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Header Short Name</label>
                  <input type="text" value={storeDraft.shortName} onChange={(e) => setStoreDraft({ ...storeDraft, shortName: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Store Owner / Contact Person</label>
                  <input type="text" value={storeDraft.ownerName} onChange={(e) => setStoreDraft({ ...storeDraft, ownerName: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Established Year</label>
                  <input type="text" value={storeDraft.establishedYear} onChange={(e) => setStoreDraft({ ...storeDraft, establishedYear: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">FSSAI Licence Number</label>
                  <input type="text" value={storeDraft.fssaiNumber} onChange={(e) => setStoreDraft({ ...storeDraft, fssaiNumber: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">GSTIN</label>
                  <input type="text" value={storeDraft.gstin} onChange={(e) => setStoreDraft({ ...storeDraft, gstin: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Phone Number (Display)</label>
                  <input
                    type="text"
                    value={storeDraft.phoneDisplay}
                    onChange={(e) =>
                      setStoreDraft({ ...storeDraft, phoneDisplay: e.target.value, phoneRaw: e.target.value.replace(/[^\d+]/g, '') })
                    }
                    className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">WhatsApp Number (digits)</label>
                  <input
                    type="text"
                    value={storeDraft.whatsappNumber}
                    onChange={(e) => setStoreDraft({ ...storeDraft, whatsappNumber: e.target.value.replace(/[^\d]/g, '') })}
                    className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">WhatsApp Desk Hours</label>
                  <input type="text" value={storeDraft.whatsappHours} onChange={(e) => setStoreDraft({ ...storeDraft, whatsappHours: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Default Low-Stock Threshold</label>
                  <input
                    type="number"
                    min="1"
                    value={storeDraft.defaultLowStockThreshold}
                    onChange={(e) => setStoreDraft({ ...storeDraft, defaultLowStockThreshold: Math.max(1, Number(e.target.value) || 1) })}
                    className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#17261F]">Homepage Hero Headline</label>
                  <input type="text" value={storeDraft.heroHeadline} onChange={(e) => setStoreDraft({ ...storeDraft, heroHeadline: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#17261F]">Homepage Supporting Text</label>
                  <textarea rows={2} value={storeDraft.heroSubheadline} onChange={(e) => setStoreDraft({ ...storeDraft, heroSubheadline: e.target.value })} className="mt-1.5 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Address Line 1</label>
                  <input type="text" value={storeDraft.addressLine1} onChange={(e) => setStoreDraft({ ...storeDraft, addressLine1: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">City, State & PIN</label>
                  <input type="text" value={storeDraft.cityStatePin} onChange={(e) => setStoreDraft({ ...storeDraft, cityStatePin: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Google Maps Directions URL</label>
                  <input type="url" value={storeDraft.mapDirectionsUrl} onChange={(e) => setStoreDraft({ ...storeDraft, mapDirectionsUrl: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Email</label>
                  <input type="email" value={storeDraft.email} onChange={(e) => setStoreDraft({ ...storeDraft, email: e.target.value })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Instagram URL</label>
                  <input type="url" value={storeDraft.socialLinks.instagram} onChange={(e) => setStoreDraft({ ...storeDraft, socialLinks: { ...storeDraft.socialLinks, instagram: e.target.value } })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#17261F]">Facebook URL</label>
                  <input type="url" value={storeDraft.socialLinks.facebook} onChange={(e) => setStoreDraft({ ...storeDraft, socialLinks: { ...storeDraft.socialLinks, facebook: e.target.value } })} className="mt-1.5 h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-xs" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#17261F]">About Store Copy</label>
                  <textarea rows={3} value={storeDraft.aboutBody} onChange={(e) => setStoreDraft({ ...storeDraft, aboutBody: e.target.value })} className="mt-1.5 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-2 text-sm" />
                </div>
              </fieldset>

              {isAdmin && (
                <div className="mt-6 flex justify-end border-t border-[#E4DCCB] pt-5">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center rounded-md bg-[#064E3B] px-6 text-sm font-semibold text-[#FBF8F1] hover:bg-[#065F46]"
                  >
                    Save Store Profile
                  </button>
                </div>
              )}
            </form>
          )}

          {/* INTEGRATIONS READINESS */}
          {activeTab === 'integrations' && (
            <div className="mt-6 rounded-xl border border-[#E4DCCB] bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-[#17261F]">
                Production Backend Readiness
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#52635B]">{backendStatus.notes}</p>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { title: 'Active Provider', value: backendStatus.provider.toUpperCase(), detail: backendStatus.isConfigured ? 'Keys detected' : 'Local browser demo' },
                  { title: 'Auth & RBAC Integration', value: backendStatus.hasAuthConfig ? 'Ready' : 'Not Connected', detail: 'Firebase/Supabase Auth adapter prepared' },
                  { title: 'Image Storage', value: backendStatus.hasStorageConfig ? 'Ready' : 'Local / CDN', detail: 'Bucket storage adapter prepared' },
                ].map((card) => (
                  <div key={card.title} className="rounded-lg border border-[#E4DCCB] bg-[#FBF8F1] p-4">
                    <p className="text-xs text-[#52635B]">{card.title}</p>
                    <p className="mt-1 font-display text-lg font-semibold text-[#064E3B]">{card.value}</p>
                    <p className="mt-0.5 text-xs text-[#52635B]">{card.detail}</p>
                  </div>
                ))}
              </div>
              <p className="mt-5 border-t border-[#E4DCCB] pt-4 text-xs text-[#52635B]">
                Populate documented <code className="font-mono">VITE_FIREBASE_*</code> or <code className="font-mono">VITE_SUPABASE_*</code> public keys in your environment and connect the repository contracts in <code className="font-mono">src/services/integrationAdapters.ts</code> to enable real multi-device sync, secure server-enforced RBAC, and cloud media storage.
              </p>
            </div>
          )}
        </div>
      </div>

      <ProductFormModal
        open={modalOpen}
        editingProduct={editingProduct}
        categories={categories}
        defaultThreshold={store.defaultLowStockThreshold}
        onClose={() => setModalOpen(false)}
        onSave={onSaveProduct}
      />

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17261F]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="animate-fade-slide w-full max-w-md rounded-xl border border-[#E4DCCB] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-semibold text-[#17261F]">Delete product?</h3>
            <p className="mt-2 text-sm text-[#52635B]">
              Remove <strong>{deleteTarget.name}</strong> ({deleteTarget.brand}) from this local demo catalogue?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-9 rounded-md border border-[#E4DCCB] px-4 text-xs font-semibold text-[#17261F] hover:bg-[#F2ECE0]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="h-9 rounded-md bg-[#991B1B] px-4 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
