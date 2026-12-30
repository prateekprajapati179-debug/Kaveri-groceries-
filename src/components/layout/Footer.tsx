import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { Category, Language, RoutePath, StoreConfig } from '../../types/store';
import { getLocalizedCategoryName, TRANSLATIONS } from '../../i18n/translations';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { BrandLogo } from '../common/BrandLogo';

interface FooterProps {
  store: StoreConfig;
  categories: Category[];
  language: Language;
  onNavigate: (path: RoutePath) => void;
  onSelectCategory: (categoryId: string) => void;
  onContactClick: (channel: 'whatsapp' | 'phone' | 'directions' | 'form') => void;
}

export function Footer({
  store,
  categories,
  language,
  onNavigate,
  onSelectCategory,
  onContactClick,
}: FooterProps) {
  const t = TRANSLATIONS[language];
  const whatsappUrl = buildWhatsAppUrl(
    store.whatsappNumber,
    buildGeneralEnquiryMessage(store.storeName)
  );
  const quickCategories = categories.slice(0, 6);

  return (
    <footer className="bg-[#064E3B] text-[#FBF8F1]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-block"
            >
              <BrandLogo name={store.shortName} logoUrl={store.logoUrl} inverted />
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#EBF3EF]/80">
              {store.tagline}
            </p>
            <p className="mt-4 text-xs text-[#D1B26D]">{t.footer.catalogueOnlyNote}</p>
            {(store.fssaiNumber || store.gstin) && (
              <div className="mt-3 space-y-0.5 text-[11px] text-[#EBF3EF]/65">
                {store.fssaiNumber && <p>FSSAI: {store.fssaiNumber}</p>}
                {store.gstin && <p>GSTIN: {store.gstin}</p>}
              </div>
            )}
          </div>

          {/* Explore Links */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-[#D1B26D]">{t.footer.explore}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EBF3EF]/85">
              {[
                { label: t.nav.home, path: '/' as RoutePath },
                { label: t.nav.products, path: '/products' as RoutePath },
                { label: t.nav.categories, path: '/categories' as RoutePath },
                { label: t.nav.about, path: '/about' as RoutePath },
                { label: t.nav.contact, path: '/contact' as RoutePath },
                { label: t.nav.adminDemo, path: '/admin' as RoutePath },
              ].map((link) => (
                <li key={link.path}>
                  <a
                    href={`#${link.path}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.path);
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-semibold text-[#D1B26D]">{t.footer.popularAisles}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#EBF3EF]/85">
              {quickCategories.map((cat) => (
                <li key={cat.id}>
                  <a
                    href="#/products"
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectCategory(cat.id);
                    }}
                    className="transition-colors hover:text-white"
                  >
                    {getLocalizedCategoryName(cat.id, cat.name, language)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Visit & Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-sans text-sm font-semibold text-[#D1B26D]">{t.footer.visitContact}</h3>
            <div className="mt-4 space-y-3 text-sm text-[#EBF3EF]/85">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D1B26D]" />
                <span>
                  {store.addressLine1}, {store.cityStatePin}
                </span>
              </p>
              <a
                href={`tel:${store.phoneRaw}`}
                onClick={() => onContactClick('phone')}
                className="flex items-center gap-2.5 transition-colors hover:text-white"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#D1B26D]" />
                <span className="tabular-nums">{store.phoneDisplay}</span>
              </a>
              <a
                href={`mailto:${store.email}`}
                className="flex items-center gap-2.5 transition-colors hover:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#D1B26D]" />
                <span className="truncate">{store.email}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onContactClick('whatsapp')}
                className="mt-2 inline-flex items-center gap-2 rounded-md border border-[#D1B26D]/60 px-3.5 py-2 text-xs font-semibold text-[#FBF8F1] transition-colors hover:bg-[#D1B26D] hover:text-[#17261F]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>{t.product.enquireWhatsApp}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom hairline copyright & demo note */}
        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-[#EBF3EF]/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {store.storeName}. {t.footer.demoNote}
          </p>
          <div className="flex items-center gap-5">
            <a href={store.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              Instagram
            </a>
            <a href={store.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              Facebook
            </a>
            <a href={store.socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
              YouTube
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
