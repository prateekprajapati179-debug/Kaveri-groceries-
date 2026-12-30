import { useEffect, useState } from 'react';
import { getCategoryFallbackImage, resolveProductImage } from '../../data/productImages';
import type { Product } from '../../types/store';
import { isValidImageUrl } from '../../utils/whatsapp';

interface ProductVisualProps {
  product: Product;
  categoryName?: string;
  className?: string;
  size?: 'card' | 'detail' | 'thumb';
}

export function ProductVisual({
  product,
  categoryName,
  className = '',
  size = 'card',
}: ProductVisualProps) {
  const primarySrc = resolveProductImage(product.id, product.categoryId, product.imageUrl);
  const fallbackSrc = getCategoryFallbackImage(product.categoryId);

  const [currentSrc, setCurrentSrc] = useState<string>(primarySrc);
  const [usingFallback, setUsingFallback] = useState<boolean>(!isValidImageUrl(primarySrc));
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Sync image state whenever product or imageUrl updates (e.g., edited in Admin)
  useEffect(() => {
    const nextPrimary = resolveProductImage(product.id, product.categoryId, product.imageUrl);
    if (isValidImageUrl(nextPrimary)) {
      setCurrentSrc(nextPrimary);
      setUsingFallback(false);
    } else {
      setCurrentSrc(fallbackSrc);
      setUsingFallback(true);
    }
    setIsLoaded(false);
  }, [product.id, product.categoryId, product.imageUrl, fallbackSrc]);

  const handleError = () => {
    if (!usingFallback && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      setUsingFallback(true);
      setIsLoaded(false);
    } else {
      setIsLoaded(true);
    }
  };

  const paddingClass =
    size === 'detail'
      ? usingFallback
        ? 'p-0'
        : 'p-6 sm:p-8'
      : size === 'thumb'
      ? usingFallback
        ? 'p-0'
        : 'p-1'
      : usingFallback
      ? 'p-0'
      : 'p-3 sm:p-4';

  const fitClass = usingFallback ? 'object-cover' : 'object-contain';

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-white ${className}`}
    >
      {/* Loading skeleton shimmer */}
      {!isLoaded && (
        <div
          className="animate-shimmer pointer-events-none absolute inset-0 bg-[#F2ECE0]/70"
          aria-hidden="true"
        />
      )}

      <img
        src={currentSrc}
        alt={`${product.brand} ${product.name} (${product.packSize})${
          categoryName ? ` – ${categoryName}` : ''
        }`}
        loading={size === 'detail' ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        className={`h-full w-full ${fitClass} ${paddingClass} transition-all duration-300 ease-out group-hover:scale-[1.03] ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
