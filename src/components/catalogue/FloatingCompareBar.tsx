import { Scale, X } from 'lucide-react';
import type { Language, Product } from '../../types/store';
import { TRANSLATIONS } from '../../i18n/translations';

interface FloatingCompareBarProps {
  products: Product[];
  language: Language;
  onOpenCompare: () => void;
  onClear: () => void;
}

export function FloatingCompareBar({
  products,
  language,
  onOpenCompare,
  onClear,
}: FloatingCompareBarProps) {
  if (products.length === 0) return null;
  const t = TRANSLATIONS[language].drawers;

  return (
    <div className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 px-4">
      <div className="flex items-center gap-3 rounded-xl border border-[#D1B26D]/70 bg-[#064E3B] px-4 py-2.5 text-[#FBF8F1] shadow-xl">
        <Scale className="h-4 w-4 shrink-0 text-[#D1B26D]" />
        <div className="hidden text-xs sm:block">
          <span className="font-semibold">{products.length}/3</span>{' '}
          <span className="text-[#EBF3EF]/85">
            {products.map((p) => p.brand).join(' · ')}
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenCompare}
          className="inline-flex h-8 items-center rounded-md bg-[#D1B26D] px-3 text-xs font-semibold text-[#17261F] hover:bg-[#e0c482] whitespace-nowrap"
        >
          {t.compareTitle} ({products.length})
        </button>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear compare list"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#FBF8F1]/80 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
