import { AlertTriangle, CheckCircle2, Copy, PackageMinus, Plus } from 'lucide-react';
import type { Category, Product } from '../../types/store';
import { getEffectiveStockQty, getEffectiveThreshold } from '../../utils/productMeta';
import { ProductVisual } from '../common/ProductVisual';

interface LowStockAlertsPanelProps {
  products: Product[];
  categories: Category[];
  defaultThreshold: number;
  canEditThreshold: boolean;
  onUpdateDefaultThreshold: (threshold: number) => void;
  onAdjustStock: (productId: string, newQty: number, threshold: number) => void;
  onCopyRestockList: (text: string) => void;
}

export function LowStockAlertsPanel({
  products,
  categories,
  defaultThreshold,
  canEditThreshold,
  onUpdateDefaultThreshold,
  onAdjustStock,
  onCopyRestockList,
}: LowStockAlertsPanelProps) {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const alertRows = products
    .map((p) => {
      const qty = getEffectiveStockQty(p);
      const threshold = getEffectiveThreshold(p, defaultThreshold);
      const severity =
        p.availability === 'out_of_stock' || qty === 0
          ? 'out'
          : p.availability === 'low_stock' || qty <= threshold
          ? 'low'
          : 'ok';
      return { product: p, qty, threshold, severity };
    })
    .filter((row) => row.severity !== 'ok')
    .sort((a, b) => a.qty - b.qty);

  const outCount = alertRows.filter((r) => r.severity === 'out').length;
  const lowCount = alertRows.filter((r) => r.severity === 'low').length;

  const restockText = alertRows
    .map(
      (r) =>
        `- ${r.product.brand} ${r.product.name} (${r.product.packSize}) [SKU: ${r.product.sku}] — Qty: ${r.qty} (Threshold: ${r.threshold})`
    )
    .join('\n');

  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-[#991B1B]/30 bg-white p-5">
          <p className="text-xs font-medium text-[#52635B]">Out of Stock</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#991B1B] tabular-nums">
            {outCount}
          </p>
          <p className="mt-1 text-xs text-[#52635B]">Needs immediate restock</p>
        </div>
        <div className="rounded-xl border border-[#B48A3E]/40 bg-white p-5">
          <p className="text-xs font-medium text-[#52635B]">At / Below Threshold</p>
          <p className="mt-2 font-display text-3xl font-semibold text-[#9A6B16] tabular-nums">
            {lowCount}
          </p>
          <p className="mt-1 text-xs text-[#52635B]">Running low on shelf</p>
        </div>
        <div className="rounded-xl border border-[#E4DCCB] bg-white p-5">
          <label htmlFor="global-threshold" className="block text-xs font-medium text-[#52635B]">
            Global Low-Stock Threshold
          </label>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="global-threshold"
              type="number"
              min="1"
              max="200"
              disabled={!canEditThreshold}
              value={defaultThreshold}
              onChange={(e) => {
                const v = Math.max(1, Math.floor(Number(e.target.value) || 1));
                onUpdateDefaultThreshold(v);
              }}
              className="h-10 w-24 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-3 font-mono text-base font-semibold text-[#064E3B] tabular-nums focus:border-[#064E3B] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <span className="text-xs text-[#52635B]">units</span>
          </div>
          <p className="mt-1 text-[11px] text-[#52635B]">
            {canEditThreshold ? 'Applies to items without custom thresholds.' : 'Admin only setting.'}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-[#E4DCCB] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <PackageMinus className="h-5 w-5 text-[#9A6B16]" />
            <h2 className="font-display text-xl font-semibold text-[#17261F]">
              Active Stock Alerts ({alertRows.length})
            </h2>
          </div>
          {alertRows.length > 0 && (
            <button
              type="button"
              onClick={() => onCopyRestockList(`Kaveri Mart Restock List:\n${restockText}`)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#064E3B]/40 bg-[#FBF8F1] px-3 text-xs font-semibold text-[#064E3B] hover:bg-[#EBF3EF]"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Restock List</span>
            </button>
          )}
        </div>

        {alertRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="h-10 w-10 text-[#065F46]" />
            <p className="mt-3 font-display text-lg font-semibold text-[#17261F]">
              All products are above threshold
            </p>
            <p className="mt-1 text-xs text-[#52635B]">
              Increase the threshold above to test alert triggers.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-[#E4DCCB]">
            {alertRows.map(({ product, qty, threshold, severity }) => (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-[#E4DCCB] bg-white">
                    <ProductVisual product={product} size="thumb" className="h-full w-full" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#17261F]">{product.name}</p>
                    <p className="text-xs text-[#52635B]">
                      {product.brand} · {categoryMap.get(product.categoryId)} ·{' '}
                      <span className="font-mono text-[11px]">{product.sku}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold tabular-nums ${
                      severity === 'out'
                        ? 'bg-[#FEF2F2] text-[#991B1B]'
                        : 'bg-[#F6EFD9] text-[#9A6B16]'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>{qty} / {threshold}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => onAdjustStock(product.id, qty + 10, threshold)}
                    className="inline-flex h-8 items-center gap-1 rounded-md bg-[#064E3B] px-3 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46]"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#D1B26D]" />
                    <span>Restock +10</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
