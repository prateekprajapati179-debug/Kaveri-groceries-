import { useState, type FormEvent } from 'react';
import { CalendarDays, Megaphone, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { Category, Product, PromoBanner, SeasonalCampaign } from '../../types/store';

interface OffersCampaignsPanelProps {
  banners: PromoBanner[];
  campaigns: SeasonalCampaign[];
  categories: Category[];
  products: Product[];
  canManage: boolean;
  onSaveBanners: (next: PromoBanner[]) => void;
  onSaveCampaigns: (next: SeasonalCampaign[]) => void;
  onNotify: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function OffersCampaignsPanel({
  banners,
  campaigns,
  categories,
  products,
  canManage,
  onSaveBanners,
  onSaveCampaigns,
  onNotify,
}: OffersCampaignsPanelProps) {
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [bannerBadge, setBannerBadge] = useState('Special Offer · Demo');
  const [bannerCta, setBannerCta] = useState('Explore Items');
  const [bannerCatId, setBannerCatId] = useState(categories[0]?.id ?? 'cat-atta');
  const [bannerValid, setBannerValid] = useState('2027-02-28');
  const [bannerTheme, setBannerTheme] = useState<PromoBanner['theme']>('emerald');

  const [campName, setCampName] = useState('');
  const [campSeason, setCampSeason] = useState('Festival Special · Demo');
  const [campDesc, setCampDesc] = useState('');
  const [campStart, setCampStart] = useState('2027-01-01');
  const [campEnd, setCampEnd] = useState('2027-01-31');
  const [campCatId, setCampCatId] = useState(categories[0]?.id ?? 'cat-dry-fruits');

  const handleAddBanner = (e: FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (bannerTitle.trim().length < 3) {
      onNotify('Banner title required', 'Enter at least 3 characters.', 'warning');
      return;
    }
    const next: PromoBanner = {
      id: `banner-${Date.now()}`,
      title: bannerTitle.trim(),
      subtitle: bannerSubtitle.trim() || 'Visit our store counter to check current bundle availability.',
      badgeText: bannerBadge.trim() || 'Store Offer · Demo',
      ctaLabel: bannerCta.trim() || 'View Items',
      targetCategoryId: bannerCatId,
      validUntil: bannerValid,
      active: true,
      theme: bannerTheme,
      isDemoData: true,
    };
    onSaveBanners([next, ...banners]);
    setBannerTitle('');
    setBannerSubtitle('');
    onNotify('Promotional banner added', `"${next.title}" is now live on the homepage.`);
  };

  const handleAddCampaign = (e: FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    if (campName.trim().length < 3) {
      onNotify('Campaign name required', 'Enter at least 3 characters.', 'warning');
      return;
    }
    const suggestedProductIds = products
      .filter((p) => p.categoryId === campCatId)
      .slice(0, 4)
      .map((p) => p.id);
    const next: SeasonalCampaign = {
      id: `camp-${Date.now()}`,
      name: campName.trim(),
      seasonLabel: campSeason.trim() || 'Seasonal Spotlight · Demo',
      description:
        campDesc.trim() ||
        'Curated festival and seasonal picks stocked at our neighbourhood counter.',
      startDate: campStart,
      endDate: campEnd,
      active: false,
      featuredCategoryIds: [campCatId],
      featuredProductIds:
        suggestedProductIds.length > 0
          ? suggestedProductIds
          : products.slice(0, 4).map((p) => p.id),
      accentTone: 'gold',
      isDemoData: true,
    };
    onSaveCampaigns([next, ...campaigns]);
    setCampName('');
    setCampDesc('');
    onNotify('Campaign created', `Activate "${next.name}" to spotlight it on the homepage.`);
  };

  return (
    <div className="mt-6 space-y-8">
      {!canManage && (
        <div className="rounded-lg border border-[#B48A3E]/40 bg-[#F6EFD9]/75 px-4 py-3 text-xs text-[#17261F]">
          <strong>Staff View-Only Mode:</strong> Only Store Admin accounts can create, toggle, or delete promotional banners and seasonal campaigns.
        </div>
      )}

      {/* Promotional Banners */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddBanner}
          className="h-fit rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <Megaphone className="h-4.5 w-4.5 text-[#064E3B]" />
            <h2 className="font-display text-lg font-semibold text-[#17261F]">
              Add Promotional Banner
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            <input
              type="text"
              placeholder="Headline (e.g., Festive Dry Fruit Pack)"
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              disabled={!canManage}
              className="h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm focus:border-[#064E3B] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <textarea
              rows={2}
              placeholder="Short description..."
              value={bannerSubtitle}
              onChange={(e) => setBannerSubtitle(e.target.value)}
              disabled={!canManage}
              className="w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-2 text-sm focus:border-[#064E3B] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Badge label"
                value={bannerBadge}
                onChange={(e) => setBannerBadge(e.target.value)}
                disabled={!canManage}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
              />
              <input
                type="text"
                placeholder="CTA label"
                value={bannerCta}
                onChange={(e) => setBannerCta(e.target.value)}
                disabled={!canManage}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={bannerCatId}
                onChange={(e) => setBannerCatId(e.target.value)}
                disabled={!canManage}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <select
                value={bannerTheme}
                onChange={(e) => setBannerTheme(e.target.value as PromoBanner['theme'])}
                disabled={!canManage}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
              >
                <option value="emerald">Emerald Theme</option>
                <option value="gold">Warm Gold Theme</option>
                <option value="ivory">Clean Ivory Theme</option>
              </select>
            </div>
            <input
              type="date"
              value={bannerValid}
              onChange={(e) => setBannerValid(e.target.value)}
              disabled={!canManage}
              className="h-9 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!canManage}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-[#064E3B] text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46] disabled:opacity-50"
            >
              <Plus className="h-4 w-4 text-[#D1B26D]" />
              <span>Publish Banner</span>
            </button>
          </div>
        </form>

        <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-[#17261F]">
            Active & Saved Banners ({banners.length})
          </h2>
          <p className="mt-1 text-xs text-[#52635B]">
            Up to 3 active banners are showcased on the homepage.
          </p>
          <div className="mt-4 space-y-3">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-[#E4DCCB] bg-[#FBF8F1] p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#9A6B16] uppercase">
                    {banner.badgeText} · {banner.theme}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#17261F]">{banner.title}</p>
                  <p className="mt-1 text-xs text-[#52635B]">{banner.subtitle}</p>
                  <p className="mt-1 text-[11px] text-[#52635B] tabular-nums">Valid till {banner.validUntil}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canManage}
                    onClick={() =>
                      onSaveBanners(
                        banners.map((b) => (b.id === banner.id ? { ...b, active: !b.active } : b))
                      )
                    }
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                      banner.active
                        ? 'border-[#064E3B] bg-[#064E3B] text-white'
                        : 'border-[#E4DCCB] bg-white text-[#52635B]'
                    }`}
                  >
                    {banner.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    disabled={!canManage}
                    aria-label={`Delete banner ${banner.title}`}
                    onClick={() => onSaveBanners(banners.filter((b) => b.id !== banner.id))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DCCB] bg-white text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Festival & Seasonal Campaign Manager */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddCampaign}
          className="h-fit rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-5"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-[#9A6B16]" />
            <h2 className="font-display text-lg font-semibold text-[#17261F]">
              Create Festival Campaign
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            <input
              type="text"
              placeholder="Campaign name (e.g., Sankranti Essentials)"
              value={campName}
              onChange={(e) => setCampName(e.target.value)}
              disabled={!canManage}
              className="h-10 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-sm focus:border-[#064E3B] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <input
              type="text"
              placeholder="Season badge"
              value={campSeason}
              onChange={(e) => setCampSeason(e.target.value)}
              disabled={!canManage}
              className="h-9 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-xs disabled:opacity-60"
            />
            <textarea
              rows={2}
              placeholder="Campaign description..."
              value={campDesc}
              onChange={(e) => setCampDesc(e.target.value)}
              disabled={!canManage}
              className="w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 py-2 text-sm disabled:opacity-60"
            />
            <select
              value={campCatId}
              onChange={(e) => setCampCatId(e.target.value)}
              disabled={!canManage}
              className="h-9 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>Feature category: {c.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="date"
                value={campStart}
                onChange={(e) => setCampStart(e.target.value)}
                disabled={!canManage}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
              />
              <input
                type="date"
                value={campEnd}
                onChange={(e) => setCampEnd(e.target.value)}
                disabled={!canManage}
                className="h-9 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs disabled:opacity-60"
              />
            </div>
            <button
              type="submit"
              disabled={!canManage}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-[#064E3B] text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46] disabled:opacity-50"
            >
              <Plus className="h-4 w-4 text-[#D1B26D]" />
              <span>Save Campaign</span>
            </button>
          </div>
        </form>

        <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-semibold text-[#17261F]">
            Festival & Seasonal Campaigns ({campaigns.length})
          </h2>
          <p className="mt-1 text-xs text-[#52635B]">
            Activate one campaign to feature its curated product spotlight on the homepage.
          </p>
          <div className="mt-4 space-y-3">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className={`flex flex-wrap items-start justify-between gap-3 rounded-lg border p-4 ${
                  camp.active ? 'border-[#B48A3E] bg-[#F6EFD9]/55' : 'border-[#E4DCCB] bg-[#FBF8F1]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#9A6B16] uppercase">
                    {camp.seasonLabel}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#17261F]">{camp.name}</p>
                  <p className="mt-1 text-xs text-[#52635B]">{camp.description}</p>
                  <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#52635B] tabular-nums">
                    <CalendarDays className="h-3.5 w-3.5" />
                    <span>{camp.startDate} to {camp.endDate} · {camp.featuredProductIds.length} featured items</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!canManage}
                    onClick={() =>
                      onSaveCampaigns(
                        campaigns.map((c) => ({
                          ...c,
                          active: c.id === camp.id ? !c.active : false,
                        }))
                      )
                    }
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                      camp.active
                        ? 'border-[#064E3B] bg-[#064E3B] text-white'
                        : 'border-[#E4DCCB] bg-white text-[#52635B]'
                    }`}
                  >
                    {camp.active ? 'Spotlight ON' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    disabled={!canManage}
                    aria-label={`Delete campaign ${camp.name}`}
                    onClick={() => onSaveCampaigns(campaigns.filter((c) => c.id !== camp.id))}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4DCCB] bg-white text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
