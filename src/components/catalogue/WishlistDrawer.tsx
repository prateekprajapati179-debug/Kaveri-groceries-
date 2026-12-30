import { useEffect } from 'react';
import { Heart, MessageCircle, Trash2, X } from 'lucide-react';
import type { Category, Language, Product, StoreConfig } from '../../types/store';
import { getLocalizedCategoryName, TRANSLATIONS } from '../../i18n/translations';
import {
  buildOutOfStockEnquiryMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
  getStockClass,
  getStockLabel,
} from '../../utils/whatsapp';
import { ProductVisual } from '../common/ProductVisual';

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  categories: Category[];
  store: StoreConfig;
  language: Language;
  onClose: () => void;
  onViewProduct: (product: Product) => void;
  onRemove: (productId: string) => void;
  onClearAll: () => void;
  onEnquireProduct: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  products,
  categories,
  store,
  language,
  onClose,
  onViewProduct,
  onRemove,
  onClearAll,
  onEnquireProduct,
}: WishlistDrawerProps) {
  const t = TRANSLATIONS[language];
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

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

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#17261F]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={t.drawers.wishlistTitle}
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#E4DCCB] bg-[#FBF8F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-4.5 w-4.5 fill-[#064E3B] text-[#064E3B]" />
            <h2 className="font-display text-xl font-semibold text-[#064E3B]">
              {t.drawers.wishlistTitle} ({products.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#52635B] hover:bg-[#F2ECE0] hover:text-[#17261F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {products.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#F2ECE0] text-[#064E3B]">
                <Heart className="h-5 w-5" />
              </span>
              <p className="mt-4 font-display text-lg font-semibold text-[#17261F]">
                {t.drawers.wishlistEmpty}
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#52635B]">
                {t.drawers.wishlistEmptyHint}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => {
                const isOos = product.availability === 'out_of_stock';
                const message = isOos
                  ? buildOutOfStockEnquiryMessage(product, store.storeName)
                  : buildProductEnquiryMessage(product, store.storeName);
                const whatsappUrl = buildWhatsAppUrl(store.whatsappNumber, message);
                const catName = getLocalizedCategoryName(
                  product.categoryId,
                  categoryMap.get(product.categoryId) ?? 'Grocery',
                  language
                );

                return (
                  <div
                    key={product.id}
                    className="flex gap-3 rounded-lg border border-[#E4DCCB] bg-white p-3"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewProduct(product);
                      }}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded border border-[#E4DCCB]/70 bg-white"
                    >
                      <ProductVisual product={product} size="thumb" className="h-full w-full" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] text-[#52635B]">
                        {product.brand} · {catName}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onViewProduct(product);
                        }}
                        className="mt-0.5 line-clamp-1 text-left text-sm font-semibold text-[#17261F] hover:text-[#064E3B]"
                      >
                        {product.name}
                      </button>
                      <div className="mt-1 flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#064E3B] tabular-nums">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-[#52635B] tabular-nums">· {product.packSize}</span>
                        <span className={`font-medium ${getStockClass(product.availability)}`}>
                          {getStockLabel(product.availability, language)}
                        </span>
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onEnquireProduct(product)}
                          className={`inline-flex h-8 items-center gap-1 rounded px-2.5 text-[11px] font-semibold ${
                            isOos
                              ? 'border border-[#991B1B]/35 bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]'
                              : 'bg-[#064E3B] text-[#FBF8F1] hover:bg-[#065F46]'
                          }`}
                        >
                          <MessageCircle className="h-3 w-3" />
                          <span>{isOos ? t.product.notifyRestock : t.product.enquire}</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => onRemove(product.id)}
                          aria-label={`Remove ${product.name} from wishlist`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#E4DCCB] text-[#52635B] hover:border-[#991B1B] hover:text-[#991B1B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {products.length > 0 && (
          <div className="border-t border-[#E4DCCB] bg-white px-5 py-4">
            <button
              type="button"
              onClick={onClearAll}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-md border border-[#E4DCCB] text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.drawers.clearWishlist}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
