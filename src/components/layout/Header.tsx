import { useState } from 'react';
import { Globe, Heart, Menu, MessageCircle, QrCode, Search, X } from 'lucide-react';
import type { Language, RoutePath, StoreConfig } from '../../types/store';
import { TRANSLATIONS } from '../../i18n/translations';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { BrandLogo } from '../common/BrandLogo';

interface HeaderProps {
  store: StoreConfig;
  activeRoute: RoutePath;
  language: Language;
  wishlistCount: number;
  onToggleLanguage: () => void;
  onOpenWishlist: () => void;
  onOpenQr: () => void;
  onNavigate: (path: RoutePath) => void;
  onOpenSearch: () => void;
  onContactClick: (channel: 'whatsapp' | 'phone' | 'directions' | 'form') => void;
}

export function Header({
  store,
  activeRoute,
  language,
  wishlistCount,
  onToggleLanguage,
  onOpenWishlist,
  onOpenQr,
  onNavigate,
  onOpenSearch,
  onContactClick,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = TRANSLATIONS[language].nav;
  const whatsappUrl = buildWhatsAppUrl(
    store.whatsappNumber,
    buildGeneralEnquiryMessage(store.storeName)
  );

  const navItems: { label: string; path: RoutePath }[] = [
    { label: t.home, path: '/' },
    { label: t.products, path: '/products' },
    { label: t.categories, path: '/categories' },
    { label: t.about, path: '/about' },
    { label: t.contact, path: '/contact' },
  ];

  const handleLinkClick = (path: RoutePath) => {
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4DCCB] bg-[#FBF8F1]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Custom brand logo */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="inline-flex items-center whitespace-nowrap shrink-0"
          aria-label={`${store.storeName} Home`}
        >
          <BrandLogo name={store.shortName} logoUrl={store.logoUrl} />
        </a>

        {/* Zone 2: Primary navigation links */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeRoute === item.path;
            return (
              <a
                key={item.path}
                href={`#${item.path}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'font-semibold text-[#064E3B]'
                    : 'text-[#52635B] hover:text-[#064E3B]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#B48A3E]"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Quick tools + Language switch + WhatsApp CTA */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label={t.searchLabel}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#17261F] transition-colors hover:bg-[#F2ECE0] hover:text-[#064E3B]"
          >
            <Search className="h-4.5 w-4.5" />
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`${t.wishlist} (${wishlistCount})`}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-[#17261F] transition-colors hover:bg-[#F2ECE0] hover:text-[#064E3B]"
          >
            <Heart className={`h-4.5 w-4.5 ${wishlistCount > 0 ? 'fill-[#064E3B] text-[#064E3B]' : ''}`} />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B48A3E] px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                {wishlistCount > 9 ? '9+' : wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenQr}
            aria-label={t.qrCode}
            title={t.qrCode}
            className="hidden h-9 w-9 items-center justify-center rounded-md text-[#17261F] transition-colors hover:bg-[#F2ECE0] hover:text-[#064E3B] sm:inline-flex"
          >
            <QrCode className="h-4.5 w-4.5" />
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label="Switch language between English and Hindi"
            className="inline-flex h-9 items-center gap-1 rounded-md border border-[#E4DCCB] bg-white px-2.5 text-xs font-semibold text-[#064E3B] transition-colors hover:border-[#064E3B] hover:bg-[#EBF3EF] whitespace-nowrap"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{language === 'en' ? 'हिंदी' : 'EN'}</span>
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onContactClick('whatsapp')}
            className="hidden items-center gap-1.5 rounded-md bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46] whitespace-nowrap shrink-0 lg:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#D1B26D]" />
            <span>{t.whatsapp}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#17261F] transition-colors hover:bg-[#F2ECE0] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E4DCCB] bg-[#FBF8F1] lg:hidden">
          <nav className="flex flex-col px-4 py-3" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const isActive = activeRoute === item.path;
              return (
                <a
                  key={item.path}
                  href={`#${item.path}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.path);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex h-12 items-center border-b border-[#E4DCCB]/70 text-sm font-medium ${
                    isActive ? 'font-semibold text-[#064E3B]' : 'text-[#17261F]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenQr();
              }}
              className="flex h-12 items-center gap-2 border-b border-[#E4DCCB]/70 text-left text-sm font-medium text-[#17261F]"
            >
              <QrCode className="h-4 w-4 text-[#064E3B]" />
              <span>{t.qrCode}</span>
            </button>
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/admin');
              }}
              className="flex h-12 items-center text-sm font-medium text-[#52635B]"
            >
              {t.adminDemo}
            </a>
            <div className="pt-3 pb-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onContactClick('whatsapp')}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#064E3B] px-4 text-sm font-semibold text-[#FBF8F1]"
              >
                <MessageCircle className="h-4 w-4 text-[#D1B26D]" />
                <span>{TRANSLATIONS[language].product.enquireWhatsApp}</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
