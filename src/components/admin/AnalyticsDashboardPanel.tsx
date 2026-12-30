import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  Database,
  Info,
  Monitor,
  MousePointerClick,
  Search,
  Smartphone,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  computeAnalyticsSummary,
  resolveDateRange,
  type PeriodMetric,
} from '../../services/analyticsService';
import type { AnalyticsPreset, AnalyticsState } from '../../types/store';

interface AnalyticsDashboardPanelProps {
  analytics: AnalyticsState;
  canClear: boolean;
  onClearEvents: () => void;
  onGoToIntegrations: () => void;
}

const PRESET_OPTIONS: { id: AnalyticsPreset; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: '7d', label: 'Last 7 Days' },
  { id: '30d', label: 'Last 30 Days' },
  { id: '90d', label: 'Last 90 Days' },
  { id: 'custom', label: 'Custom' },
];

const EVENT_TYPE_LABELS: Record<string, string> = {
  visit_start: 'Visit Started',
  product_view: 'Product View',
  category_view: 'Category View',
  search_query: 'Search Query',
  whatsapp_click: 'WhatsApp Click',
  phone_click: 'Phone Click',
  directions_click: 'Directions Click',
  form_submit: 'Enquiry Form',
  wishlist_add: 'Wishlist Save',
  compare_add: 'Compare Added',
  qr_download: 'QR Download',
  banner_click: 'Banner Click',
};

function DeltaBadge({ metric }: { metric: PeriodMetric }) {
  if (metric.deltaPct === null) {
    return (
      <span className="text-[11px] font-medium text-[#52635B]">
        No prior data
      </span>
    );
  }
  const positive = metric.deltaPct > 0;
  const zero = metric.deltaPct === 0;
  if (zero) {
    return <span className="text-[11px] font-medium text-[#52635B]">0% vs prev</span>;
  }
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums ${
        positive ? 'text-[#065F46]' : 'text-[#991B1B]'
      }`}
    >
      {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      <span>{positive ? `+${metric.deltaPct}%` : `${metric.deltaPct}%`} vs prev</span>
    </span>
  );
}

function formatShortTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AnalyticsDashboardPanel({
  analytics,
  canClear,
  onClearEvents,
  onGoToIntegrations,
}: AnalyticsDashboardPanelProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const weekAgoStr = new Date(Date.now() - 6 * 86_400_000).toISOString().slice(0, 10);

  const [preset, setPreset] = useState<AnalyticsPreset>('7d');
  const [customStart, setCustomStart] = useState(weekAgoStr);
  const [customEnd, setCustomEnd] = useState(todayStr);
  const [productFilter, setProductFilter] = useState('');
  const [productSort, setProductSort] = useState<'views' | 'whatsapp'>('views');
  const [confirmClear, setConfirmClear] = useState(false);

  const rangeWindow = useMemo(
    () => resolveDateRange(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const summary = useMemo(
    () => computeAnalyticsSummary(analytics.events, rangeWindow),
    [analytics.events, rangeWindow]
  );

  const filteredProducts = useMemo(() => {
    const q = productFilter.trim().toLowerCase();
    const list = summary.productPerformance.filter((row) => {
      if (!q) return true;
      return (
        row.name.toLowerCase().includes(q) ||
        row.brand.toLowerCase().includes(q) ||
        row.sku.toLowerCase().includes(q) ||
        row.categoryName.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) =>
      productSort === 'whatsapp'
        ? b.whatsappClicks - a.whatsappClicks || b.views - a.views
        : b.views - a.views || b.whatsappClicks - a.whatsappClicks
    );
  }, [summary.productPerformance, productFilter, productSort]);

  const hasData = summary.totalEventsInRange > 0;
  const totalDeviceEvents = summary.mobileEvents + summary.desktopEvents;
  const mobilePct = totalDeviceEvents > 0 ? Math.round((summary.mobileEvents / totalDeviceEvents) * 100) : 0;

  return (
    <div className="mt-6 space-y-6">
      {/* Honest Storage & Setup Banner */}
      {analytics.storageMode === 'local_only' && (
        <div className="flex flex-col gap-3 rounded-xl border border-[#B48A3E]/50 bg-[#F6EFD9]/80 p-4 text-xs text-[#17261F] sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#9A6B16]" />
            <div className="space-y-1">
              <p className="font-semibold">
                Cloud Database Not Connected — Tracking This Browser Only
              </p>
              <p className="leading-relaxed text-[#52635B]">
                Because remote database setup was declined, analytics events are stored in the same browser <code className="font-mono">localStorage</code> used by this storefront (zero fabricated sample data). Connect Firebase or Supabase to aggregate visits across all customer devices.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToIntegrations}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-[#064E3B]/40 bg-white px-3 text-xs font-semibold text-[#064E3B] hover:bg-[#EBF3EF] whitespace-nowrap"
          >
            <Database className="h-3.5 w-3.5" />
            <span>Database Setup Info</span>
          </button>
        </div>
      )}

      {/* Privacy & Attribution Honesty Note */}
      <div className="flex items-start gap-2 rounded-lg border border-[#E4DCCB] bg-white px-4 py-2.5 text-xs text-[#52635B]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#064E3B]" />
        <p>
          Privacy-conscious anonymous visitor & session tracking (refresh-safe, 30-min session window). WhatsApp metrics count <strong>button clicks only</strong>—not completed messages. No customer identities, orders, sales, or revenue are fabricated.
        </p>
      </div>

      {/* Date Range Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E4DCCB] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Analytics date range">
          <Calendar className="mr-1 h-4 w-4 text-[#064E3B]" />
          {PRESET_OPTIONS.map((opt) => {
            const active = preset === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPreset(opt.id)}
                className={`h-9 rounded-md px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#064E3B] text-[#FBF8F1]'
                    : 'border border-[#E4DCCB] bg-[#FBF8F1] text-[#52635B] hover:border-[#064E3B] hover:text-[#064E3B]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {preset === 'custom' && (
            <>
              <input
                type="date"
                aria-label="Start date"
                value={customStart}
                max={customEnd}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs"
              />
              <span className="text-xs text-[#52635B]">to</span>
              <input
                type="date"
                aria-label="End date"
                value={customEnd}
                min={customStart}
                max={todayStr}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs"
              />
            </>
          )}
          {canClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E4DCCB] bg-white px-3 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Recorded Events</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-7">
        {[
          { label: 'Unique Visitors', metric: summary.uniqueVisitors },
          { label: 'Total Visits', metric: summary.totalVisits },
          { label: 'Product Views', metric: summary.productViews },
          { label: 'Category Views', metric: summary.categoryViews },
          { label: 'Search Queries', metric: summary.searchQueries },
          { label: 'WhatsApp Clicks', metric: summary.whatsappClicks },
          { label: 'Phone Clicks', metric: summary.phoneClicks },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-[#E4DCCB] bg-white p-4">
            <p className="text-[11px] font-medium text-[#52635B]">{item.label}</p>
            <p className="mt-1.5 font-display text-2xl font-semibold text-[#064E3B] tabular-nums">
              {item.metric.current.toLocaleString('en-IN')}
            </p>
            <div className="mt-1">
              <DeltaBadge metric={item.metric} />
            </div>
          </div>
        ))}
      </div>

      {/* Empty / Insufficient Data Banner when 0 events in range */}
      {!hasData ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E4DCCB] bg-white px-6 py-14 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F2ECE0] text-[#064E3B]">
            <BarChart3 className="h-6 w-6" />
          </span>
          <h3 className="mt-4 font-display text-xl font-semibold text-[#17261F]">
            Insufficient data for {rangeWindow.label}
          </h3>
          <p className="mt-2 max-w-md text-sm text-[#52635B]">
            No real events have been recorded in this date window yet. Browse products, search items, switch categories, or click WhatsApp / Phone buttons on the storefront to generate live tracked events here immediately.
          </p>
        </div>
      ) : (
        <>
          {/* Interactive Traffic Line Chart + Enquiry Trend Chart */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6">
              <h3 className="font-display text-lg font-semibold text-[#17261F]">
                Traffic & Product Views Trend
              </h3>
              <p className="mt-0.5 text-xs text-[#52635B]">
                {rangeWindow.label} · Anonymous visits vs unique visitors vs product views
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={summary.timeSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4DCCB" />
                    <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#52635B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#52635B' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E4DCCB',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="uniqueVisitors" name="Unique Visitors" stroke="#064E3B" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="visits" name="Total Visits" stroke="#047857" strokeWidth={2} strokeDasharray="4 3" dot={{ r: 2.5 }} />
                    <Line type="monotone" dataKey="productViews" name="Product Views" stroke="#B48A3E" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6">
              <h3 className="font-display text-lg font-semibold text-[#17261F]">
                Enquiry Activity Trends
              </h3>
              <p className="mt-0.5 text-xs text-[#52635B]">
                Button clicks only (WhatsApp & Phone) · Not confirmed messages or calls
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={summary.timeSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4DCCB" />
                    <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#52635B' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#52635B' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E4DCCB',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="whatsappClicks" name="WhatsApp Clicks" stroke="#064E3B" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="phoneClicks" name="Phone Clicks" stroke="#B48A3E" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Category Performance Bar Chart + Device & Action Breakdown */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6 xl:col-span-7">
              <h3 className="font-display text-lg font-semibold text-[#17261F]">
                Category Performance
              </h3>
              <p className="mt-0.5 text-xs text-[#52635B]">
                Direct aisle selections and product views per category
              </p>
              {summary.categoryPerformance.length === 0 ? (
                <p className="py-12 text-center text-xs text-[#52635B]">
                  No category views recorded in this range yet.
                </p>
              ) : (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={summary.categoryPerformance.slice(0, 8)} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4DCCB" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#52635B' }} interval={0} angle={-18} textAnchor="end" height={48} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#52635B' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderColor: '#E4DCCB',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="views" name="Category Views" fill="#064E3B" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="productViews" name="Product Views" fill="#B48A3E" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="space-y-6 xl:col-span-5">
              {/* Device Split */}
              <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-[#17261F]">
                  Device Breakdown
                </h3>
                <div className="mt-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#17261F]">
                      <Smartphone className="h-4 w-4 text-[#064E3B]" /> Mobile
                    </span>
                    <span className="font-mono font-semibold text-[#064E3B] tabular-nums">
                      {summary.mobileEvents} events ({mobilePct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F2ECE0]">
                    <div className="h-full rounded-full bg-[#064E3B]" style={{ width: `${mobilePct}%` }} />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#17261F]">
                      <Monitor className="h-4 w-4 text-[#B48A3E]" /> Desktop
                    </span>
                    <span className="font-mono font-semibold text-[#9A6B16] tabular-nums">
                      {summary.desktopEvents} events ({100 - mobilePct}%)
                    </span>
                  </div>
                </div>
              </div>

              {/* Additional Recorded Interactions */}
              <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-[#17261F]">
                  Engagement Actions
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                  {[
                    { label: 'Out-of-Stock Clicks', value: summary.outOfStockClicks },
                    { label: 'Wishlist Saves', value: summary.wishlistAdds },
                    { label: 'Compare Selections', value: summary.compareAdds },
                    { label: 'Banner Clicks', value: summary.bannerClicks },
                    { label: 'QR Downloads', value: summary.qrDownloads },
                    { label: 'Directions Clicks', value: summary.directionsClicks },
                    { label: 'Form Submissions', value: summary.formSubmits },
                    { label: 'Total Raw Events', value: summary.totalEventsInRange },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-md bg-[#FBF8F1] px-3 py-2">
                      <span className="text-[#52635B]">{item.label}</span>
                      <span className="font-mono font-semibold text-[#064E3B] tabular-nums">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Product Performance Table */}
          <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#17261F]">
                  Product Performance Table
                </h3>
                <p className="text-xs text-[#52635B]">
                  Most viewed products and WhatsApp enquiry button clicks
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#52635B]" />
                  <input
                    type="search"
                    value={productFilter}
                    onChange={(e) => setProductFilter(e.target.value)}
                    placeholder="Filter product or SKU..."
                    className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] pr-3 pl-8 text-xs focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                </div>
                <select
                  aria-label="Sort product performance"
                  value={productSort}
                  onChange={(e) => setProductSort(e.target.value as 'views' | 'whatsapp')}
                  className="h-9 rounded-md border border-[#E4DCCB] bg-white px-2.5 text-xs"
                >
                  <option value="views">Sort: Views</option>
                  <option value="whatsapp">Sort: WhatsApp Clicks</option>
                </select>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#52635B]">
                No product views or enquiry clicks recorded in this window.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-[#E4DCCB] bg-[#F2ECE0]/70 font-semibold text-[#17261F]">
                    <tr>
                      <th className="px-3 py-2.5">Product</th>
                      <th className="px-3 py-2.5">SKU</th>
                      <th className="px-3 py-2.5">Category</th>
                      <th className="px-3 py-2.5 text-right">Views</th>
                      <th className="px-3 py-2.5 text-right">WhatsApp Clicks</th>
                      <th className="px-3 py-2.5 text-right">OOS Clicks</th>
                      <th className="px-3 py-2.5 text-right">Last Activity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4DCCB]/80">
                    {filteredProducts.map((row) => (
                      <tr key={row.productId} className="hover:bg-[#FBF8F1]">
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-[#17261F]">{row.name}</p>
                          <p className="text-[11px] text-[#52635B]">{row.brand}</p>
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[11px] text-[#52635B]">{row.sku}</td>
                        <td className="px-3 py-2.5 text-[#52635B]">{row.categoryName}</td>
                        <td className="px-3 py-2.5 text-right font-mono font-semibold text-[#064E3B] tabular-nums">
                          {row.views}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-semibold text-[#17261F] tabular-nums">
                          {row.whatsappClicks}
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#991B1B] tabular-nums">
                          {row.outOfStockClicks}
                        </td>
                        <td className="px-3 py-2.5 text-right text-[11px] text-[#52635B] tabular-nums">
                          {formatShortTime(row.lastEventAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Search Queries + Live Recent Event Log */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6 xl:col-span-5">
              <h3 className="font-display text-lg font-semibold text-[#17261F]">
                Most Searched Queries
              </h3>
              {summary.topSearches.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#52635B]">
                  No search queries recorded in this date range.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-[#E4DCCB]">
                  {summary.topSearches.map((item) => (
                    <div key={item.query} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#17261F]">{item.query}</p>
                        <p className="text-[11px] text-[#52635B]">{formatShortTime(item.lastSearchedAt)}</p>
                      </div>
                      <span className="shrink-0 font-mono font-semibold text-[#064E3B] tabular-nums">
                        {item.count} ({item.sharePct}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E4DCCB] bg-white p-5 sm:p-6 xl:col-span-7">
              <div className="flex items-center gap-2">
                <MousePointerClick className="h-4.5 w-4.5 text-[#064E3B]" />
                <h3 className="font-display text-lg font-semibold text-[#17261F]">
                  Recent Recorded Events (Live Verification)
                </h3>
              </div>
              <p className="mt-0.5 text-xs text-[#52635B]">
                Shows the latest 15 timestamped events with anonymous session IDs and device type.
              </p>
              <div className="mt-4 max-h-72 overflow-y-auto divide-y divide-[#E4DCCB]">
                {summary.recentEvents.map((ev) => (
                  <div key={ev.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="min-w-0">
                      <span className="inline-block rounded bg-[#EBF3EF] px-2 py-0.5 text-[10px] font-semibold text-[#064E3B]">
                        {EVENT_TYPE_LABELS[ev.eventType] ?? ev.eventType}
                      </span>
                      <span className="ml-2 font-medium text-[#17261F]">
                        {ev.productName ?? ev.searchQuery ?? ev.categoryName ?? ev.bannerTitle ?? ev.pagePath ?? '—'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[#52635B]">
                      <span className="font-mono">{ev.sessionId.slice(0, 9)}</span>
                      <span className="capitalize">{ev.deviceType}</span>
                      <span className="tabular-nums">{formatShortTime(ev.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Clear Events Confirmation Modal */}
      {confirmClear && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17261F]/65 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmClear(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E4DCCB] bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-xl font-semibold text-[#17261F]">
              Clear all recorded analytics events?
            </h3>
            <p className="mt-2 text-sm text-[#52635B]">
              This permanently removes the {analytics.events.length} locally stored events from this browser.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-9 rounded-md border border-[#E4DCCB] px-4 text-xs font-semibold text-[#17261F]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearEvents();
                  setConfirmClear(false);
                }}
                className="h-9 rounded-md bg-[#991B1B] px-4 text-xs font-semibold text-white"
              >
                Clear Events
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
