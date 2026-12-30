import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Heart,
  MessageCircle,
  Scale,
  XCircle,
} from 'lucide-react';
import type { Language, Product, StoreConfig } from '../../types/store';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  buildOutOfStockEnquiryMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  formatINR,
  getStockClass,
  getStockLabel,
} from '../../utils/whatsapp';
import { ProductVisual } from '../common/ProductVisual';

interface ProductCardProps {
  product: Product;
  categoryName: string;
  store: StoreConfig;
  language?: Language;
  isWishlisted?: boolean;
  isCompared?: boolean;
  onToggleWishlist?: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  onEnquireClick?: (product: Product) => void;
}

export function ProductCard({
  product,
  categoryName,
  store,
  language = 'en',
  isWishlisted = false,
  isCompared = false,
  onToggleWishlist,
  onToggleCompare,
  onViewDetails,
  onEnquireClick,
}: ProductCardProps) {
  const t = TRANSLATIONS[language].product;
  const isOos = product.availability === 'out_of_stock';
  const whatsappUrl = buildWhatsAppUrl(
    store.whatsappNumber,
    isOos
      ? buildOutOfStockEnquiryMessage(product, store.storeName)
      : buildProductEnquiryMessage(product, store.storeName)
  );
  const stockLabel = getStockLabel(product.availability, language);
  const stockClass = getStockClass(product.availability);

  const StockIcon =
    product.availability === 'in_stock'
      ? CheckCircle2
      : product.availability === 'low_stock'
      ? AlertTriangle
      : XCircle;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#E4DCCB] bg-white transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E4DCCB]/70 bg-white">
        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="h-full w-full text-left focus-visible:outline-offset-[-2px]"
          aria-label={`View details for ${product.name}`}
        >
          <ProductVisual
            product={product}
            categoryName={categoryName}
            className="h-full w-full"
          />
        </button>

        {/* Wishlist & Compare floating controls */}
        {(onToggleWishlist || onToggleCompare) && (
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            {onToggleWishlist && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWishlist(product);
                }}
                aria-label={isWishlisted ? t.savedWishlist : t.addWishlist}
                title={isWishlisted ? t.savedWishlist : t.addWishlist}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-xs transition-colors ${
                  isWishlisted
                    ? 'border-[#064E3B] bg-[#064E3B] text-white'
                    : 'border-[#E4DCCB] bg-white/95 text-[#52635B] hover:border-[#064E3B] hover:text-[#064E3B]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-white' : ''}`} />
              </button>
            )}
            {onToggleCompare && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCompare(product);
                }}
                aria-label={isCompared ? t.addedCompare : t.addCompare}
                title={isCompared ? t.addedCompare : t.addCompare}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-xs transition-colors ${
                  isCompared
                    ? 'border-[#B48A3E] bg-[#B48A3E] text-white'
                    : 'border-[#E4DCCB] bg-white/95 text-[#52635B] hover:border-[#B48A3E] hover:text-[#9A6B16]'
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1.5 text-xs text-[#52635B]">
          <span className="truncate font-medium">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0 tabular-nums">{product.packSize}</span>
        </p>

        <h3 className="mt-1.5 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-[#17261F]">
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="text-left transition-colors hover:text-[#064E3B]"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-1 text-xs text-[#52635B]/85">{categoryName}</p>

        <div className="mt-auto pt-3.5">
          <div className="flex items-baseline justify-between gap-2 border-t border-[#E4DCCB]/80 pt-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-base font-medium text-[#17261F] tabular-nums">
                {formatINR(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <span className="font-mono text-xs text-[#52635B] line-through tabular-nums">
                  {formatINR(product.mrp)}
                </span>
              )}
            </div>
            <span className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${stockClass}`}>
              <StockIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{stockLabel}</span>
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-2.5 text-xs font-semibold text-[#17261F] transition-colors hover:border-[#064E3B] hover:bg-[#EBF3EF] hover:text-[#064E3B] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5 shrink-0" />
              <span>{t.details}</span>
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onEnquireClick?.(product)}
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                isOos
                  ? 'border border-[#991B1B]/35 bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]'
                  : 'bg-[#064E3B] text-[#FBF8F1] hover:bg-[#065F46]'
              }`}
            >
              <MessageCircle className={`h-3.5 w-3.5 shrink-0 ${isOos ? 'text-[#991B1B]' : 'text-[#D1B26D]'}`} />
              <span>{isOos ? t.notifyRestock : t.enquire}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
