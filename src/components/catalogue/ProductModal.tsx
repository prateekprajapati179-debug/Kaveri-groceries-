import { useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  Barcode,
  CheckCircle2,
  Copy,
  Heart,
  MessageCircle,
  Phone,
  Scale,
  X,
  XCircle,
} from 'lucide-react';
import type { Category, Language, Product, StoreConfig } from '../../types/store';
import { getLocalizedCategoryName, TRANSLATIONS } from '../../i18n/translations';
import { getRelatedProducts } from '../../utils/productMeta';
import {
  buildOutOfStockEnquiryMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
  getStockClass,
  getStockLabel,
} from '../../utils/whatsapp';
import { ProductVisual } from '../common/ProductVisual';

interface ProductModalProps {
  product: Product | null;
  categories: Category[];
  allProducts: Product[];
  store: StoreConfig;
  language: Language;
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (product: Product) => void;
  onToggleCompare: (product: Product) => void;
  onClose: () => void;
  onSelectRelated: (product: Product) => void;
  onCopyDetails: (text: string) => void;
  onEnquireClick: (product: Product) => void;
  onContactClick: (channel: 'whatsapp' | 'phone' | 'directions' | 'form') => void;
}

export function ProductModal({
  product,
  categories,
  allProducts,
  store,
  language,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onClose,
  onSelectRelated,
  onCopyDetails,
  onEnquireClick,
  onContactClick,
}: ProductModalProps) {
  const t = TRANSLATIONS[language].product;

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  const categoryName = useMemo(() => {
    if (!product) return 'Grocery';
    const raw = categories.find((c) => c.id === product.categoryId)?.name ?? 'Grocery';
    return getLocalizedCategoryName(product.categoryId, raw, language);
  }, [product, categories, language]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return getRelatedProducts(product, allProducts, 4);
  }, [product, allProducts]);

  if (!product) return null;

  const isOos = product.availability === 'out_of_stock';
  const message = isOos
    ? buildOutOfStockEnquiryMessage(product, store.storeName)
    : buildProductEnquiryMessage(product, store.storeName);
  const whatsappUrl = buildWhatsAppUrl(store.whatsappNumber, message);
  const stockLabel = getStockLabel(product.availability, language);
  const stockClass = getStockClass(product.availability);
  const StockIcon =
    product.availability === 'in_stock'
      ? CheckCircle2
      : product.availability === 'low_stock'
      ? AlertTriangle
      : XCircle;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17261F]/65 p-4 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-[#E4DCCB] bg-[#FBF8F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3.5 right-3.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4DCCB] bg-white/95 text-[#17261F] shadow-sm transition-colors hover:bg-[#064E3B] hover:text-white"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Photograph */}
          <div className="aspect-[4/3] w-full border-b border-[#E4DCCB] bg-white md:aspect-auto md:min-h-[380px] md:border-r md:border-b-0">
            <ProductVisual
              product={product}
              categoryName={categoryName}
              size="detail"
              className="h-full w-full"
            />
          </div>

          {/* Right: Specs & Actions */}
          <div className="flex flex-col p-6 sm:p-7">
            <p className="text-xs font-medium text-[#52635B]">
              <span>{product.brand}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{categoryName}</span>
            </p>

            <h2
              id="product-modal-title"
              className="mt-2 pr-8 font-display text-2xl font-semibold leading-tight text-[#17261F]"
            >
              {product.name}
            </h2>

            <div className="mt-4 flex flex-wrap items-baseline gap-2.5 border-b border-[#E4DCCB] pb-4">
              <span className="font-mono text-2xl font-semibold text-[#064E3B] tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="font-mono text-sm text-[#52635B] line-through tabular-nums">
                  MRP {formatINR(product.mrp)}
                </span>
              )}
              <span className="text-xs text-[#52635B]">
                · {t.packSize}: <strong className="font-semibold text-[#17261F] tabular-nums">{product.packSize}</strong>
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${stockClass}`}>
                <StockIcon className="h-4 w-4 shrink-0" />
                <span>{stockLabel}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product)}
                  className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                    isWishlisted
                      ? 'border-[#064E3B] bg-[#064E3B] text-white'
                      : 'border-[#E4DCCB] bg-white text-[#17261F] hover:border-[#064E3B]'
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-white' : ''}`} />
                  <span>{isWishlisted ? t.savedWishlist : t.addWishlist}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleCompare(product)}
                  className={`inline-flex h-8 items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                    isCompared
                      ? 'border-[#B48A3E] bg-[#B48A3E] text-white'
                      : 'border-[#E4DCCB] bg-white text-[#17261F] hover:border-[#B48A3E]'
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" />
                  <span>{isCompared ? t.addedCompare : t.addCompare}</span>
                </button>
              </div>
            </div>

            {isOos && (
              <div className="mt-3 rounded-md border border-[#991B1B]/25 bg-[#FEF2F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#991B1B]">
                {t.outOfStockNote}
              </div>
            )}

            <p className="mt-4 text-sm leading-relaxed text-[#52635B]">
              {product.description}
            </p>

            {/* SKU & Barcode Metadata */}
            {(product.sku || product.barcode) && (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-[#E4DCCB]/80 bg-white px-3 py-2 text-[11px] text-[#52635B]">
                {product.sku && (
                  <span>
                    <strong className="font-semibold text-[#17261F]">{t.sku}:</strong>{' '}
                    <span className="font-mono">{product.sku}</span>
                  </span>
                )}
                {product.barcode && (
                  <span className="inline-flex items-center gap-1">
                    <Barcode className="h-3.5 w-3.5 text-[#064E3B]" />
                    <strong className="font-semibold text-[#17261F]">{t.barcode}:</strong>{' '}
                    <span className="font-mono">{product.barcode}</span>
                  </span>
                )}
              </div>
            )}

            {product.storageNote && (
              <p className="mt-3 rounded-md bg-[#F2ECE0] px-3.5 py-2.5 text-xs leading-relaxed text-[#17261F]">
                <strong className="font-semibold">{t.storageTip}:</strong> {product.storageNote}
              </p>
            )}

            <p className="mt-4 text-xs text-[#52635B]">{t.pickupOnlyNote}</p>

            <div className="mt-auto space-y-2.5 pt-5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onEnquireClick(product)}
                className={`flex h-11 w-full items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition-colors ${
                  isOos
                    ? 'bg-[#991B1B] text-white hover:bg-[#7F1D1D]'
                    : 'bg-[#064E3B] text-[#FBF8F1] hover:bg-[#065F46]'
                }`}
              >
                <MessageCircle className={`h-4.5 w-4.5 ${isOos ? 'text-white' : 'text-[#D1B26D]'}`} />
                <span>{isOos ? t.requestRestockWhatsApp : t.enquireWhatsApp}</span>
              </a>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${store.phoneRaw}`}
                  onClick={() => onContactClick('phone')}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#E4DCCB] bg-white px-3 text-xs font-semibold text-[#17261F] transition-colors hover:border-[#064E3B] hover:text-[#064E3B]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{t.callStore}</span>
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onCopyDetails(
                      `${product.brand} ${product.name} (${product.packSize}) – ${formatINR(product.price)}${product.sku ? ` [SKU: ${product.sku}]` : ''}`
                    )
                  }
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#E4DCCB] bg-white px-3 text-xs font-semibold text-[#17261F] transition-colors hover:border-[#064E3B] hover:text-[#064E3B]"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.copyDetails}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Product Recommendations */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-[#E4DCCB] bg-white p-6">
            <h3 className="font-display text-lg font-semibold text-[#17261F]">
              {t.relatedHeading}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {relatedProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRelated(item)}
                  className="group flex flex-col overflow-hidden rounded-lg border border-[#E4DCCB] bg-[#FBF8F1] text-left transition-colors hover:border-[#064E3B]"
                >
                  <div className="aspect-[4/3] w-full border-b border-[#E4DCCB]/70 bg-white">
                    <ProductVisual product={item} size="thumb" className="h-full w-full" />
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-[11px] text-[#52635B]">{item.brand}</p>
                    <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-[#17261F] group-hover:text-[#064E3B]">
                      {item.name}
                    </p>
                    <p className="mt-1 font-mono text-xs font-medium text-[#064E3B] tabular-nums">
                      {formatINR(item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
