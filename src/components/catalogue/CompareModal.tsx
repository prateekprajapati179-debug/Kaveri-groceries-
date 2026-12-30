import { useEffect } from 'react';
import { MessageCircle, Scale, Trash2, X } from 'lucide-react';
import type { Language, Product, StoreConfig } from '../../types/store';
import { TRANSLATIONS } from '../../i18n/translations';
import { estimateUnitPrice } from '../../utils/productMeta';
import {
  buildOutOfStockEnquiryMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
  getStockClass,
  getStockLabel,
} from '../../utils/whatsapp';
import { ProductVisual } from '../common/ProductVisual';

interface CompareModalProps {
  open: boolean;
  products: Product[];
  store: StoreConfig;
  language: Language;
  onClose: () => void;
  onRemove: (productId: string) => void;
  onClearAll: () => void;
  onEnquireProduct: (product: Product) => void;
}

export function CompareModal({
  open,
  products,
  store,
  language,
  onClose,
  onRemove,
  onClearAll,
  onEnquireProduct,
}: CompareModalProps) {
  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const lowestPrice = products.length > 0 ? Math.min(...products.map((p) => p.price)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17261F]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-xl border border-[#E4DCCB] bg-[#FBF8F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Scale className="h-5 w-5 text-[#064E3B]" />
            <div>
              <h2 id="compare-modal-title" className="font-display text-xl font-semibold text-[#064E3B]">
                {t.drawers.compareTitle} ({products.length}/3)
              </h2>
              <p className="text-xs text-[#52635B]">{t.drawers.compareSubtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {products.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="hidden h-9 items-center gap-1.5 rounded-md border border-[#E4DCCB] px-3 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] sm:inline-flex"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.drawers.clearCompare}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#52635B] hover:bg-[#F2ECE0] hover:text-[#17261F]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {products.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#52635B]">{t.drawers.compareEmpty}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E4DCCB] bg-white">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E4DCCB] bg-[#F2ECE0]/50">
                    <th className="w-40 px-4 py-3 text-xs font-semibold text-[#52635B]">
                      {t.drawers.attribute}
                    </th>
                    {products.map((product) => (
                      <th key={product.id} className="border-l border-[#E4DCCB] p-4 align-top">
                        <div className="flex items-start justify-between gap-2">
                          <div className="h-20 w-24 shrink-0 overflow-hidden rounded border border-[#E4DCCB] bg-white">
                            <ProductVisual product={product} size="thumb" className="h-full w-full" />
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(product.id)}
                            aria-label={`Remove ${product.name} from compare`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E4DCCB] text-[#52635B] hover:border-[#991B1B] hover:text-[#991B1B]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2.5 line-clamp-2 font-display text-base font-semibold text-[#17261F]">
                          {product.name}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DCCB]">
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">{t.drawers.brand}</td>
                    {products.map((p) => (
                      <td key={p.id} className="border-l border-[#E4DCCB] px-4 py-3 font-medium text-[#17261F]">
                        {p.brand}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">{t.drawers.price}</td>
                    {products.map((p) => {
                      const isLowest = products.length > 1 && p.price === lowestPrice;
                      return (
                        <td key={p.id} className="border-l border-[#E4DCCB] px-4 py-3">
                          <span className="font-mono text-base font-semibold text-[#064E3B] tabular-nums">
                            {formatINR(p.price)}
                          </span>
                          {isLowest && (
                            <span className="ml-2 inline-block rounded bg-[#EBF3EF] px-2 py-0.5 text-[10px] font-semibold text-[#064E3B]">
                              {t.drawers.lowestPrice}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">{t.drawers.mrp}</td>
                    {products.map((p) => (
                      <td key={p.id} className="border-l border-[#E4DCCB] px-4 py-3 font-mono text-xs text-[#52635B] tabular-nums">
                        {p.mrp ? formatINR(p.mrp) : '—'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">{t.drawers.packSize}</td>
                    {products.map((p) => (
                      <td key={p.id} className="border-l border-[#E4DCCB] px-4 py-3 font-medium tabular-nums">
                        {p.packSize}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">{t.drawers.estUnitPrice}</td>
                    {products.map((p) => (
                      <td key={p.id} className="border-l border-[#E4DCCB] px-4 py-3 font-mono text-xs text-[#17261F] tabular-nums">
                        {estimateUnitPrice(p.price, p.packSize)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">{t.drawers.availability}</td>
                    {products.map((p) => (
                      <td key={p.id} className={`border-l border-[#E4DCCB] px-4 py-3 text-xs font-semibold ${getStockClass(p.availability)}`}>
                        {getStockLabel(p.availability, language)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">{t.drawers.sku}</td>
                    {products.map((p) => (
                      <td key={p.id} className="border-l border-[#E4DCCB] px-4 py-3 font-mono text-[11px] text-[#52635B]">
                        <div>{p.sku ?? '—'}</div>
                        <div className="opacity-75">{p.barcode ?? ''}</div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-xs font-semibold text-[#52635B]">WhatsApp</td>
                    {products.map((p) => {
                      const isOos = p.availability === 'out_of_stock';
                      const url = buildWhatsAppUrl(
                        store.whatsappNumber,
                        isOos
                          ? buildOutOfStockEnquiryMessage(p, store.storeName)
                          : buildProductEnquiryMessage(p, store.storeName)
                      );
                      return (
                        <td key={p.id} className="border-l border-[#E4DCCB] px-4 py-3">
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => onEnquireProduct(p)}
                            className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold ${
                              isOos
                                ? 'border border-[#991B1B]/35 bg-[#FEF2F2] text-[#991B1B]'
                                : 'bg-[#064E3B] text-[#FBF8F1] hover:bg-[#065F46]'
                            }`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            <span>{isOos ? t.product.notifyRestock : t.product.enquire}</span>
                          </a>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
