import { ArrowUp } from 'lucide-react';
import { useScrollTop } from '../../hooks/useScrollTop';

export function BackToTop() {
  const { visible, scrollToTop } = useScrollTop(440);
  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className="fixed bottom-4 left-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#E4DCCB] bg-white/95 text-[#064E3B] shadow-md backdrop-blur-xs transition-all duration-150 hover:bg-[#064E3B] hover:text-[#FBF8F1] sm:bottom-6 sm:left-6"
    >
      <ArrowUp className="h-4.5 w-4.5" />
    </button>
  );
}
