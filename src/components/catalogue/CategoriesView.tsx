import { ArrowRight } from 'lucide-react';
import type { Category, Product } from '../../types/store';
import { CategoryIcon } from '../common/CategoryIcon';

interface CategoriesViewProps {
  categories: Category[];
  products: Product[];
  onSelectCategory: (categoryId: string) => void;
}

export function CategoriesView({
  categories,
  products,
  onSelectCategory,
}: CategoriesViewProps) {
  return (
    <div className="min-h-[70vh] bg-[#FBF8F1] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#E4DCCB] pb-7">
          <p className="text-xs font-semibold tracking-wider text-[#B48A3E] uppercase">
            Complete Store Directory
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-[#064E3B] sm:text-4xl">
            All {categories.length} Grocery Categories
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#52635B]">
            Our aisles cover dry staples, oils, spices, packaged snacks, beverages, personal care, and household cleaning essentials. Select any aisle to view available products.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const items = products.filter((p) => p.categoryId === cat.id);
            const inStockCount = items.filter((p) => p.availability === 'in_stock').length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-[#E4DCCB] bg-white text-left transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F2ECE0]">
                  <img
                    src={cat.groupImage}
                    alt={cat.name}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#17261F]/60 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#FBF8F1]/95 text-[#064E3B] shadow-sm">
                    <CategoryIcon name={cat.iconName} className="h-4.5 w-4.5" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="font-display text-lg font-semibold text-[#17261F] group-hover:text-[#064E3B]">
                    {cat.name}
                  </h2>
                  <p className="mt-1.5 mb-4 line-clamp-2 text-xs leading-relaxed text-[#52635B]">
                    {cat.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between border-t border-[#E4DCCB]/80 pt-3 text-xs">
                    <span className="text-[#52635B] tabular-nums">
                      {items.length} listed · {inStockCount} in stock
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#064E3B]">
                      Browse <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
