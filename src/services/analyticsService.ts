import type {
  AnalyticsEvent,
  AnalyticsEventType,
  AnalyticsPreset,
  AnalyticsState,
  RoutePath,
} from '../types/store';
import { inspectBackendConfig } from './integrationAdapters';

/**
 * Real, privacy-conscious event tracking backed by the SAME storage engine
 * currently used by the grocery storefront.
 *
 * - Stores ZERO fabricated / sample / placeholder metrics.
 * - Uses random anonymous visitor IDs (localStorage) and session-scoped IDs
 *   (sessionStorage, 30-min idle expiry) so page refreshes do NOT inflate
 *   unique visitors or total visits.
 * - Does NOT collect names, emails, phones, IP addresses, or fingerprints.
 * - When a remote database (Firebase/Supabase) is not connected, storageMode
 *   is explicitly reported as 'local_only' so the owner dashboard displays
 *   an honest setup notice.
 */
const EVENTS_KEY = 'kaveri_mart_analytics_events_v3';
const VISITOR_ID_KEY = 'kaveri_mart_anon_visitor_v1';
const SESSION_KEY = 'kaveri_mart_visit_session_v1';
const SESSION_IDLE_MS = 30 * 60 * 1000; // 30 minutes
const MAX_STORED_EVENTS = 2000;

interface StoredSession {
  id: string;
  lastActiveAt: number;
  visitLogged: boolean;
}

function generateAnonymousId(prefix: string): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    }
  } catch {
    // Fallback below
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function detectDeviceType(): 'mobile' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  return window.innerWidth < 768 ? 'mobile' : 'desktop';
}

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const next = generateAnonymousId('vis');
    window.localStorage.setItem(VISITOR_ID_KEY, next);
    return next;
  } catch {
    return generateAnonymousId('vis');
  }
}

function getOrCreateSession(): { session: StoredSession; isNewVisit: boolean } {
  const now = Date.now();
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredSession;
      if (parsed?.id && now - parsed.lastActiveAt <= SESSION_IDLE_MS) {
        const updated: StoredSession = { ...parsed, lastActiveAt: now };
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(updated));
        return { session: updated, isNewVisit: !parsed.visitLogged };
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const created: StoredSession = {
    id: generateAnonymousId('ses'),
    lastActiveAt: now,
    visitLogged: true,
  };
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(created));
  } catch {
    // Ignore storage write errors
  }
  return { session: created, isNewVisit: true };
}

function readEvents(): AnalyticsEvent[] {
  try {
    const raw = window.localStorage.getItem(EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AnalyticsEvent =>
        item &&
        typeof item.id === 'string' &&
        typeof item.eventType === 'string' &&
        typeof item.timestamp === 'string' &&
        typeof item.visitorId === 'string' &&
        typeof item.sessionId === 'string'
    );
  } catch {
    return [];
  }
}

function writeEvents(events: AnalyticsEvent[]): void {
  try {
    const trimmed = events.slice(-MAX_STORED_EVENTS);
    window.localStorage.setItem(EVENTS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore quota errors
  }
}

let lastSearchKey = '';
let lastSearchTs = 0;

export function getAnalyticsStorageMode(): AnalyticsState['storageMode'] {
  const backend = inspectBackendConfig();
  return backend.isConfigured ? 'cloud_connected' : 'local_only';
}

export const analyticsService = {
  load(): AnalyticsState {
    return {
      events: readEvents(),
      storageMode: getAnalyticsStorageMode(),
    };
  },

  /**
   * Records a website visit ONCE per browser session (30-min idle expiry).
   * Refreshing the page within the same session will NOT count as a new visit
   * or a new unique visitor.
   */
  recordVisitIfNew(pagePath: RoutePath = '/'): AnalyticsEvent | null {
    const visitorId = getOrCreateVisitorId();
    const { session, isNewVisit } = getOrCreateSession();
    if (!isNewVisit) return null;

    const event: AnalyticsEvent = {
      id: generateAnonymousId('evt'),
      eventType: 'visit_start',
      timestamp: new Date().toISOString(),
      visitorId,
      sessionId: session.id,
      deviceType: detectDeviceType(),
      pagePath,
    };
    const next = [...readEvents(), event];
    writeEvents(next);
    return event;
  },

  recordEvent(
    eventType: AnalyticsEventType,
    payload: Omit<
      AnalyticsEvent,
      'id' | 'eventType' | 'timestamp' | 'visitorId' | 'sessionId' | 'deviceType'
    > = {}
  ): AnalyticsEvent | null {
    const nowMs = Date.now();
    const visitorId = getOrCreateVisitorId();
    const { session } = getOrCreateSession();

    // Prevent duplicate identical search query logging within 15 seconds
    if (eventType === 'search_query') {
      const normalized = (payload.searchQuery ?? '').trim().toLowerCase();
      if (normalized.length < 2) return null;
      const dedupeKey = `${session.id}:${normalized}`;
      if (dedupeKey === lastSearchKey && nowMs - lastSearchTs < 15_000) {
        return null;
      }
      lastSearchKey = dedupeKey;
      lastSearchTs = nowMs;
      payload = { ...payload, searchQuery: normalized };
    }

    const event: AnalyticsEvent = {
      id: generateAnonymousId('evt'),
      eventType,
      timestamp: new Date(nowMs).toISOString(),
      visitorId,
      sessionId: session.id,
      deviceType: detectDeviceType(),
      ...payload,
    };
    const next = [...readEvents(), event];
    writeEvents(next);
    return event;
  },

  clear(): AnalyticsState {
    try {
      window.localStorage.removeItem(EVENTS_KEY);
    } catch {
      // Ignore
    }
    return {
      events: [],
      storageMode: getAnalyticsStorageMode(),
    };
  },
};

export interface DateRangeWindow {
  start: Date;
  end: Date;
  prevStart: Date;
  prevEnd: Date;
  bucketMode: 'hour' | 'day';
  label: string;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function resolveDateRange(
  preset: AnalyticsPreset,
  customStart: string,
  customEnd: string
): DateRangeWindow {
  const now = new Date();
  let start: Date;
  let end: Date;
  let label: string;

  if (preset === 'today') {
    start = startOfDay(now);
    end = endOfDay(now);
    label = 'Today';
  } else if (preset === '7d') {
    end = endOfDay(now);
    start = startOfDay(new Date(now.getTime() - 6 * 86_400_000));
    label = 'Last 7 Days';
  } else if (preset === '30d') {
    end = endOfDay(now);
    start = startOfDay(new Date(now.getTime() - 29 * 86_400_000));
    label = 'Last 30 Days';
  } else if (preset === '90d') {
    end = endOfDay(now);
    start = startOfDay(new Date(now.getTime() - 89 * 86_400_000));
    label = 'Last 90 Days';
  } else {
    const s = customStart ? new Date(`${customStart}T00:00:00`) : startOfDay(new Date(now.getTime() - 6 * 86_400_000));
    const e = customEnd ? new Date(`${customEnd}T23:59:59.999`) : endOfDay(now);
    start = Number.isNaN(s.getTime()) ? startOfDay(now) : s;
    end = Number.isNaN(e.getTime()) || e < start ? endOfDay(start) : e;
    label = `${start.toISOString().slice(0, 10)} to ${end.toISOString().slice(0, 10)}`;
  }

  const durationMs = end.getTime() - start.getTime() + 1;
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs + 1);
  const bucketMode: 'hour' | 'day' = durationMs <= 26 * 3_600_000 ? 'hour' : 'day';

  return { start, end, prevStart, prevEnd, bucketMode, label };
}

export interface PeriodMetric {
  current: number;
  previous: number;
  deltaPct: number | null; // null = insufficient prior data
}

function makeMetric(current: number, previous: number): PeriodMetric {
  if (previous <= 0) {
    return { current, previous, deltaPct: null };
  }
  return {
    current,
    previous,
    deltaPct: Math.round(((current - previous) / previous) * 100),
  };
}

export interface AnalyticsSummary {
  totalEventsInRange: number;
  uniqueVisitors: PeriodMetric;
  totalVisits: PeriodMetric;
  productViews: PeriodMetric;
  categoryViews: PeriodMetric;
  searchQueries: PeriodMetric;
  whatsappClicks: PeriodMetric;
  phoneClicks: PeriodMetric;
  outOfStockClicks: number;
  wishlistAdds: number;
  compareAdds: number;
  bannerClicks: number;
  qrDownloads: number;
  directionsClicks: number;
  formSubmits: number;
  mobileEvents: number;
  desktopEvents: number;
  timeSeries: {
    bucket: string;
    visits: number;
    uniqueVisitors: number;
    productViews: number;
    whatsappClicks: number;
    phoneClicks: number;
  }[];
  productPerformance: {
    productId: string;
    name: string;
    brand: string;
    sku: string;
    categoryName: string;
    views: number;
    whatsappClicks: number;
    outOfStockClicks: number;
    lastEventAt: string;
  }[];
  categoryPerformance: {
    categoryId: string;
    name: string;
    views: number;
    productViews: number;
  }[];
  topSearches: {
    query: string;
    count: number;
    sharePct: number;
    lastSearchedAt: string;
  }[];
  recentEvents: AnalyticsEvent[];
}

function bucketKey(date: Date, mode: 'hour' | 'day'): string {
  if (mode === 'hour') {
    return `${String(date.getHours()).padStart(2, '0')}:00`;
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function bucketLabel(key: string, mode: 'hour' | 'day'): string {
  if (mode === 'hour') return key;
  const parts = key.split('-');
  if (parts.length !== 3) return key;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${Number(parts[2])} ${months[Number(parts[1]) - 1] ?? ''}`;
}

export function computeAnalyticsSummary(
  events: AnalyticsEvent[],
  window: DateRangeWindow
): AnalyticsSummary {
  const startMs = window.start.getTime();
  const endMs = window.end.getTime();
  const prevStartMs = window.prevStart.getTime();
  const prevEndMs = window.prevEnd.getTime();

  const curEvents: AnalyticsEvent[] = [];
  const prevEvents: AnalyticsEvent[] = [];

  for (const ev of events) {
    const t = new Date(ev.timestamp).getTime();
    if (Number.isNaN(t)) continue;
    if (t >= startMs && t <= endMs) curEvents.push(ev);
    else if (t >= prevStartMs && t <= prevEndMs) prevEvents.push(ev);
  }

  const countMetrics = (list: AnalyticsEvent[]) => {
    const visitors = new Set<string>();
    const visits = new Set<string>();
    let productViews = 0;
    let categoryViews = 0;
    let searchQueries = 0;
    let whatsappClicks = 0;
    let phoneClicks = 0;

    for (const ev of list) {
      visitors.add(ev.visitorId);
      visits.add(ev.sessionId);
      if (ev.eventType === 'product_view') productViews++;
      else if (ev.eventType === 'category_view') categoryViews++;
      else if (ev.eventType === 'search_query') searchQueries++;
      else if (ev.eventType === 'whatsapp_click') whatsappClicks++;
      else if (ev.eventType === 'phone_click') phoneClicks++;
    }

    return {
      uniqueVisitors: visitors.size,
      totalVisits: visits.size,
      productViews,
      categoryViews,
      searchQueries,
      whatsappClicks,
      phoneClicks,
    };
  };

  const curStats = countMetrics(curEvents);
  const prevStats = countMetrics(prevEvents);

  // Initialize ordered buckets so line chart axes are continuous
  const buckets = new Map<
    string,
    {
      sessions: Set<string>;
      visitors: Set<string>;
      productViews: number;
      whatsappClicks: number;
      phoneClicks: number;
    }
  >();

  if (window.bucketMode === 'hour') {
    for (let h = 0; h < 24; h++) {
      const k = `${String(h).padStart(2, '0')}:00`;
      buckets.set(k, { sessions: new Set(), visitors: new Set(), productViews: 0, whatsappClicks: 0, phoneClicks: 0 });
    }
  } else {
    const cursor = new Date(window.start);
    let safety = 0;
    while (cursor.getTime() <= endMs && safety < 180) {
      const k = bucketKey(cursor, 'day');
      buckets.set(k, { sessions: new Set(), visitors: new Set(), productViews: 0, whatsappClicks: 0, phoneClicks: 0 });
      cursor.setDate(cursor.getDate() + 1);
      safety++;
    }
  }

  let outOfStockClicks = 0;
  let wishlistAdds = 0;
  let compareAdds = 0;
  let bannerClicks = 0;
  let qrDownloads = 0;
  let directionsClicks = 0;
  let formSubmits = 0;
  let mobileEvents = 0;
  let desktopEvents = 0;

  const productAgg = new Map<
    string,
    {
      productId: string;
      name: string;
      brand: string;
      sku: string;
      categoryName: string;
      views: number;
      whatsappClicks: number;
      outOfStockClicks: number;
      lastEventAt: string;
    }
  >();

  const categoryAgg = new Map<
    string,
    { categoryId: string; name: string; views: number; productViews: number }
  >();

  const searchAgg = new Map<string, { count: number; lastSearchedAt: string }>();

  for (const ev of curEvents) {
    if (ev.deviceType === 'mobile') mobileEvents++;
    else desktopEvents++;

    const key = bucketKey(new Date(ev.timestamp), window.bucketMode);
    const b = buckets.get(key);
    if (b) {
      b.sessions.add(ev.sessionId);
      b.visitors.add(ev.visitorId);
      if (ev.eventType === 'product_view') b.productViews++;
      if (ev.eventType === 'whatsapp_click') b.whatsappClicks++;
      if (ev.eventType === 'phone_click') b.phoneClicks++;
    }

    if (ev.eventType === 'whatsapp_click' && ev.isOutOfStock) outOfStockClicks++;
    if (ev.eventType === 'wishlist_add') wishlistAdds++;
    if (ev.eventType === 'compare_add') compareAdds++;
    if (ev.eventType === 'banner_click') bannerClicks++;
    if (ev.eventType === 'qr_download') qrDownloads++;
    if (ev.eventType === 'directions_click') directionsClicks++;
    if (ev.eventType === 'form_submit') formSubmits++;

    if (ev.productId && (ev.eventType === 'product_view' || ev.eventType === 'whatsapp_click')) {
      const existing = productAgg.get(ev.productId) ?? {
        productId: ev.productId,
        name: ev.productName ?? ev.productId,
        brand: ev.productBrand ?? '—',
        sku: ev.productSku ?? '—',
        categoryName: ev.categoryName ?? 'Grocery',
        views: 0,
        whatsappClicks: 0,
        outOfStockClicks: 0,
        lastEventAt: ev.timestamp,
      };
      if (ev.eventType === 'product_view') existing.views++;
      if (ev.eventType === 'whatsapp_click') {
        existing.whatsappClicks++;
        if (ev.isOutOfStock) existing.outOfStockClicks++;
      }
      if (ev.timestamp > existing.lastEventAt) existing.lastEventAt = ev.timestamp;
      productAgg.set(ev.productId, existing);
    }

    if (ev.categoryId && (ev.eventType === 'category_view' || ev.eventType === 'product_view')) {
      const cat = categoryAgg.get(ev.categoryId) ?? {
        categoryId: ev.categoryId,
        name: ev.categoryName ?? ev.categoryId,
        views: 0,
        productViews: 0,
      };
      if (ev.eventType === 'category_view') cat.views++;
      if (ev.eventType === 'product_view') cat.productViews++;
      categoryAgg.set(ev.categoryId, cat);
    }

    if (ev.eventType === 'search_query' && ev.searchQuery) {
      const q = ev.searchQuery.trim().toLowerCase();
      const s = searchAgg.get(q) ?? { count: 0, lastSearchedAt: ev.timestamp };
      s.count++;
      if (ev.timestamp > s.lastSearchedAt) s.lastSearchedAt = ev.timestamp;
      searchAgg.set(q, s);
    }
  }

  const timeSeries = Array.from(buckets.entries()).map(([k, val]) => ({
    bucket: bucketLabel(k, window.bucketMode),
    visits: val.sessions.size,
    uniqueVisitors: val.visitors.size,
    productViews: val.productViews,
    whatsappClicks: val.whatsappClicks,
    phoneClicks: val.phoneClicks,
  }));

  const productPerformance = Array.from(productAgg.values()).sort(
    (a, b) => b.views - a.views || b.whatsappClicks - a.whatsappClicks
  );

  const categoryPerformance = Array.from(categoryAgg.values()).sort(
    (a, b) => b.views + b.productViews - (a.views + a.productViews)
  );

  const totalSearchCount = Array.from(searchAgg.values()).reduce((sum, s) => sum + s.count, 0) || 1;
  const topSearches = Array.from(searchAgg.entries())
    .map(([query, data]) => ({
      query,
      count: data.count,
      sharePct: Math.round((data.count / totalSearchCount) * 100),
      lastSearchedAt: data.lastSearchedAt,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const recentEvents = [...curEvents]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 15);

  return {
    totalEventsInRange: curEvents.length,
    uniqueVisitors: makeMetric(curStats.uniqueVisitors, prevStats.uniqueVisitors),
    totalVisits: makeMetric(curStats.totalVisits, prevStats.totalVisits),
    productViews: makeMetric(curStats.productViews, prevStats.productViews),
    categoryViews: makeMetric(curStats.categoryViews, prevStats.categoryViews),
    searchQueries: makeMetric(curStats.searchQueries, prevStats.searchQueries),
    whatsappClicks: makeMetric(curStats.whatsappClicks, prevStats.whatsappClicks),
    phoneClicks: makeMetric(curStats.phoneClicks, prevStats.phoneClicks),
    outOfStockClicks,
    wishlistAdds,
    compareAdds,
    bannerClicks,
    qrDownloads,
    directionsClicks,
    formSubmits,
    mobileEvents,
    desktopEvents,
    timeSeries,
    productPerformance,
    categoryPerformance,
    topSearches,
    recentEvents,
  };
}
