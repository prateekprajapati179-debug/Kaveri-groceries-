import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  ShieldCheck,
  Store,
  UserRound,
  Users,
} from 'lucide-react';
import { STORE_COUNTER_IMAGE } from '../../data/categories';
import { TRANSLATIONS } from '../../i18n/translations';
import type { CustomerEnquiry, Language, StoreConfig } from '../../types/store';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';
import { QrCodeCard } from '../common/QrCodeCard';

interface StoreInfoViewProps {
  store: StoreConfig;
  language: Language;
  mode: 'about' | 'contact';
  onSubmitEnquiry: (enquiry: Omit<CustomerEnquiry, 'id' | 'createdAt'>) => void;
  onContactClick: (channel: 'whatsapp' | 'phone' | 'directions' | 'form') => void;
  onQrDownload: () => void;
  onCopyUrl: (url: string) => void;
}

export function StoreInfoView({
  store,
  language,
  mode,
  onSubmitEnquiry,
  onContactClick,
  onQrDownload,
  onCopyUrl,
}: StoreInfoViewProps) {
  const t = TRANSLATIONS[language];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; message?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  const generalWhatsApp = buildWhatsAppUrl(
    store.whatsappNumber,
    buildGeneralEnquiryMessage(store.storeName)
  );
  const shareUrl =
    store.catalogueShareUrl?.trim() ||
    `${window.location.origin}${window.location.pathname}#/products`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { name?: string; phone?: string; message?: string } = {};
    if (name.trim().length < 2) nextErrors.name = 'Please enter your name.';
    if (phone.replace(/[^\d]/g, '').length < 10) {
      nextErrors.phone = 'Please enter a valid 10-digit phone number.';
    }
    if (message.trim().length < 10) {
      nextErrors.message = 'Please describe your enquiry (at least 10 characters).';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmitEnquiry({
      name: name.trim(),
      phone: phone.trim(),
      message: message.trim(),
    });
    onContactClick('form');

    setName('');
    setPhone('');
    setMessage('');
    setSubmitted(true);
  };

  return (
    <div className="min-h-[70vh] bg-[#FBF8F1] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#E4DCCB] pb-7">
          <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
            {mode === 'about' ? t.nav.about : t.nav.contact}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#064E3B] sm:text-4xl">
            {mode === 'about' ? store.aboutHeading : `${t.nav.contact} · ${store.storeName}`}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#52635B]">
            Editable demo store profile displayed below. Shop owners can update address, hours, FSSAI, GSTIN, owner details, and social links from the Admin Panel.
          </p>
        </div>

        {/* About Section */}
        <section className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] overflow-hidden rounded-xl border border-[#E4DCCB] bg-[#F2ECE0]">
              <img
                src={STORE_COUNTER_IMAGE}
                alt={`Service counter at ${store.storeName}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col justify-center rounded-xl border border-[#E4DCCB] bg-white p-7 sm:p-8 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
              Digital Store Profile · Est. {store.establishedYear}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#17261F] sm:text-3xl">
              {store.storeName}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#52635B]">{store.aboutBody}</p>

            {/* Business Registration / Owner Details */}
            <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-[#E4DCCB] bg-[#FBF8F1] p-4 text-xs sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-[#064E3B]" />
                <div>
                  <p className="font-semibold text-[#17261F]">Store Owner</p>
                  <p className="text-[#52635B]">{store.ownerName}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#064E3B]" />
                <div>
                  <p className="font-semibold text-[#17261F]">FSSAI Licence</p>
                  <p className="font-mono text-[11px] text-[#52635B]">{store.fssaiNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 sm:col-span-2">
                <Store className="mt-0.5 h-4 w-4 shrink-0 text-[#064E3B]" />
                <div>
                  <p className="font-semibold text-[#17261F]">GSTIN</p>
                  <p className="font-mono text-[11px] text-[#52635B]">{store.gstin}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E4DCCB] pt-5 sm:grid-cols-3">
              <div>
                <Store className="h-4.5 w-4.5 text-[#064E3B]" />
                <p className="mt-2 text-xs font-semibold text-[#17261F]">In-Store Counter</p>
                <p className="mt-0.5 text-xs text-[#52635B]">Direct walk-in pickup</p>
              </div>
              <div>
                <ShieldCheck className="h-4.5 w-4.5 text-[#064E3B]" />
                <p className="mt-2 text-xs font-semibold text-[#17261F]">Quality Focus</p>
                <p className="mt-0.5 text-xs text-[#52635B]">Trusted everyday brands</p>
              </div>
              <div>
                <Users className="h-4.5 w-4.5 text-[#064E3B]" />
                <p className="mt-2 text-xs font-semibold text-[#17261F]">Personal Help</p>
                <p className="mt-0.5 text-xs text-[#52635B]">Call or WhatsApp first</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact, Location & QR */}
        <section className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 sm:p-7">
              <h2 className="font-display text-2xl font-semibold text-[#17261F]">
                Store Information
              </h2>

              <div className="mt-6 space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B]" />
                  <div>
                    <p className="font-semibold text-[#17261F]">Address (Editable Demo)</p>
                    <p className="mt-0.5 text-[#52635B]">{store.addressLine1}</p>
                    <p className="text-[#52635B]">{store.addressLine2}</p>
                    <p className="text-[#52635B]">{store.cityStatePin}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B]" />
                  <div>
                    <p className="font-semibold text-[#17261F]">Phone Number</p>
                    <a
                      href={`tel:${store.phoneRaw}`}
                      onClick={() => onContactClick('phone')}
                      className="mt-0.5 inline-block font-mono text-sm font-medium text-[#064E3B] hover:underline tabular-nums"
                    >
                      {store.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B]" />
                  <div>
                    <p className="font-semibold text-[#17261F]">WhatsApp Desk</p>
                    <a
                      href={generalWhatsApp}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onContactClick('whatsapp')}
                      className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-[#064E3B] hover:underline"
                    >
                      <span className="font-mono tabular-nums">+{store.whatsappNumber}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    {store.whatsappHours && (
                      <p className="mt-0.5 text-xs text-[#52635B]">{store.whatsappHours}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B]" />
                  <div>
                    <p className="font-semibold text-[#17261F]">Email</p>
                    <a
                      href={`mailto:${store.email}`}
                      className="mt-0.5 inline-block text-sm text-[#52635B] hover:text-[#064E3B] hover:underline"
                    >
                      {store.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-t border-[#E4DCCB] pt-5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#064E3B]" />
                  <div className="w-full">
                    <p className="font-semibold text-[#17261F]">Opening Hours</p>
                    <dl className="mt-2 space-y-1.5">
                      {store.openingHours.map((slot) => (
                        <div key={slot.days} className="flex justify-between gap-4 text-xs sm:text-sm">
                          <dt className="text-[#52635B]">{slot.days}</dt>
                          <dd className="font-medium text-[#17261F] tabular-nums">{slot.hours}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-[#E4DCCB] pt-5">
                <a
                  href={`tel:${store.phoneRaw}`}
                  onClick={() => onContactClick('phone')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 text-xs font-semibold text-[#17261F] transition-colors hover:border-[#064E3B] hover:text-[#064E3B]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{t.product.callStore}</span>
                </a>
                <a
                  href={store.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onContactClick('directions')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[#064E3B] px-3 text-xs font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46]"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#D1B26D]" />
                  <span>Directions</span>
                </a>
              </div>
            </div>

            {/* Live Store Catalogue QR Card */}
            <div className="rounded-xl border border-[#E4DCCB] bg-white p-6">
              <h3 className="font-display text-lg font-semibold text-[#17261F]">
                {t.drawers.qrTitle}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#52635B]">
                {t.drawers.qrSubtitle}
              </p>
              <div className="mt-4">
                <QrCodeCard
                  url={shareUrl}
                  storeName={store.storeName}
                  language={language}
                  size={170}
                  onDownload={onQrDownload}
                  onCopy={onCopyUrl}
                  compact
                />
              </div>
            </div>
          </div>

          <div className="space-y-8 lg:col-span-7">
            {/* Map Placeholder */}
            <div className="overflow-hidden rounded-xl border border-[#E4DCCB] bg-white">
              <div className="flex items-center justify-between border-b border-[#E4DCCB] px-5 py-3.5">
                <p className="text-sm font-semibold text-[#17261F]">Google Maps Location (Placeholder)</p>
                <a
                  href={store.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onContactClick('directions')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#064E3B] hover:underline"
                >
                  <span>Open Directions</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="relative flex aspect-[16/8] w-full flex-col items-center justify-center bg-[#EBF3EF] p-6 text-center">
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="map-grid-v2" width="40" height="40" patternUnits="userSpaceOnUse">
                      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#064E3B" strokeWidth="0.6" strokeOpacity="0.22" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#map-grid-v2)" />
                  <path d="M 0 110 Q 220 90 480 140 T 900 100" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeOpacity="0.85" />
                  <path d="M 260 0 L 290 360" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeOpacity="0.8" />
                </svg>
                <div className="relative z-10 flex max-w-md flex-col items-center">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#064E3B] text-[#D1B26D] shadow-md">
                    <MapPin className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-display text-lg font-semibold text-[#17261F]">
                    {store.mapEmbedLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52635B]">
                    {store.addressLine1}, {store.cityStatePin}
                  </p>
                  <p className="mt-2 text-xs text-[#52635B]/85">{store.mapCoordinatesHint}</p>
                </div>
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="rounded-xl border border-[#E4DCCB] bg-white p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-[#17261F]">
                Send an Enquiry
              </h2>
              <p className="mt-1.5 text-sm text-[#52635B]">
                Submit a quick question about product availability. In demo mode, messages are saved locally in your browser and viewable in the Admin Panel.
              </p>

              {submitted && (
                <div className="mt-5 flex items-start gap-2.5 rounded-md bg-[#EBF3EF] px-4 py-3 text-sm text-[#064E3B]">
                  <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                  <div>
                    <p className="font-semibold">Enquiry saved to demo log</p>
                    <p className="mt-0.5 text-xs">
                      You can also tap WhatsApp below to send a message directly.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="enq-name" className="block text-xs font-semibold text-[#17261F]">
                      Your Name
                    </label>
                    <input
                      id="enq-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setSubmitted(false);
                      }}
                      placeholder="e.g., Rohan Sharma"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3.5 text-sm text-[#17261F] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                    />
                    {errors.name && <p className="mt-1 text-xs text-[#991B1B]">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="enq-phone" className="block text-xs font-semibold text-[#17261F]">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="enq-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setSubmitted(false);
                      }}
                      placeholder="e.g., +91 98XXX XXXXX"
                      className="mt-1.5 h-11 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3.5 text-sm text-[#17261F] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                    />
                    {errors.phone && <p className="mt-1 text-xs text-[#991B1B]">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="enq-message" className="block text-xs font-semibold text-[#17261F]">
                    Items or Question
                  </label>
                  <textarea
                    id="enq-message"
                    rows={4}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      setSubmitted(false);
                    }}
                    placeholder="Ask about availability of basmati rice, atta, ghee, or household items..."
                    className="mt-1.5 w-full rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3.5 py-2.5 text-sm text-[#17261F] focus:border-[#064E3B] focus:bg-white focus:outline-none"
                  />
                  {errors.message && <p className="mt-1 text-xs text-[#991B1B]">{errors.message}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-md bg-[#064E3B] px-5 text-sm font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46]"
                  >
                    <Send className="h-4 w-4 text-[#D1B26D]" />
                    <span>Submit Enquiry</span>
                  </button>
                  <a
                    href={generalWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onContactClick('whatsapp')}
                    className="inline-flex h-11 items-center gap-2 rounded-md border border-[#E4DCCB] bg-white px-5 text-sm font-semibold text-[#064E3B] transition-colors hover:border-[#064E3B]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp Instead</span>
                  </a>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
