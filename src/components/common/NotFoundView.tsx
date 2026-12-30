import { ArrowLeft, Search } from 'lucide-react';
import type { RoutePath } from '../../types/store';

interface NotFoundViewProps {
  onNavigate: (path: RoutePath) => void;
}

export function NotFoundView({ onNavigate }: NotFoundViewProps) {
  return (
    <div className="flex min-h-[65vh] items-center justify-center bg-[#FBF8F1] px-4 py-16">
      <div className="max-w-lg text-center">
        <p className="font-mono text-sm font-semibold text-[#B48A3E] tabular-nums">404</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[#064E3B]">
          This aisle could not be found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#52635B]">
          The page you are looking for may have moved or does not exist in this grocery catalogue demo.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#064E3B] px-5 text-sm font-semibold text-[#FBF8F1] transition-colors hover:bg-[#065F46]"
          >
            <ArrowLeft className="h-4 w-4 text-[#D1B26D]" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/products')}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#E4DCCB] bg-white px-5 text-sm font-semibold text-[#17261F] transition-colors hover:border-[#064E3B] hover:text-[#064E3B]"
          >
            <Search className="h-4 w-4" />
            <span>Browse Catalogue</span>
          </button>
        </div>
      </div>
    </div>
  );
}
