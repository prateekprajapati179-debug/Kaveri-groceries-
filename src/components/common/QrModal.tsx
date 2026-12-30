import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { Language, StoreConfig } from '../../types/store';
import { TRANSLATIONS } from '../../i18n/translations';
import { QrCodeCard } from './QrCodeCard';

interface QrModalProps {
  open: boolean;
  store: StoreConfig;
  language: Language;
  onClose: () => void;
  onDownload: () => void;
  onCopy: (url: string) => void;
}

export function QrModal({
  open,
  store,
  language,
  onClose,
  onDownload,
  onCopy,
}: QrModalProps) {
  const t = TRANSLATIONS[language].drawers;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const targetUrl =
    store.catalogueShareUrl?.trim() ||
    `${window.location.origin}${window.location.pathname}#/products`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17261F]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide relative w-full max-w-md rounded-xl border border-[#E4DCCB] bg-[#FBF8F1] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR modal"
          className="absolute top-3.5 right-3.5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DCCB] bg-white text-[#17261F] hover:bg-[#064E3B] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="qr-modal-title" className="pr-8 font-display text-2xl font-semibold text-[#064E3B]">
          {t.qrTitle}
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-[#52635B]">{t.qrSubtitle}</p>

        <div className="mt-5">
          <QrCodeCard
            url={targetUrl}
            storeName={store.storeName}
            language={language}
            size={210}
            onDownload={onDownload}
            onCopy={onCopy}
          />
        </div>
      </div>
    </div>
  );
}
