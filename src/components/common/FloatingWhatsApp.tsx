import { MessageCircle } from 'lucide-react';
import type { StoreConfig } from '../../types/store';
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from '../../utils/whatsapp';

interface FloatingWhatsAppProps {
  store: StoreConfig;
  onContactClick?: () => void;
}

export function FloatingWhatsApp({ store, onContactClick }: FloatingWhatsAppProps) {
  const url = buildWhatsAppUrl(store.whatsappNumber, buildGeneralEnquiryMessage(store.storeName));

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => onContactClick?.()}
      aria-label={`Chat with ${store.storeName} on WhatsApp`}
      className="fixed right-4 bottom-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#064E3B] px-4 text-sm font-semibold text-[#FBF8F1] shadow-lg transition-transform duration-150 hover:scale-[1.03] hover:bg-[#065F46] active:scale-[0.98] sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-5 w-5 shrink-0 text-[#D1B26D]" />
      <span className="hidden whitespace-nowrap sm:inline">WhatsApp</span>
    </a>
  );
}
