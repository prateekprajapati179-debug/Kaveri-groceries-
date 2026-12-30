import type { Product, StockStatus } from '../types/store';

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Generate a clean store SKU if a product does not have a custom SKU saved yet. */
export function generateProductSku(product: Product): string {
  if (product.sku?.trim()) return product.sku.trim();
  const brandCode = product.brand.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'KGM';
  const idDigits = product.id.replace(/\D/g, '').padStart(3, '0').slice(-3);
  const catCode = product.categoryId.replace('cat-', '').replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'GEN';
  return `KGM-${catCode}-${brandCode}-${idDigits}`;
}

/** Generate a realistic deterministic 13-digit EAN-style demo barcode. */
export function generateProductBarcode(product: Product): string {
  if (product.barcode?.trim()) return product.barcode.trim();
  const seed = String(hashCode(product.id + product.name)).padStart(9, '0').slice(0, 9);
  const body = `890${seed}`; // 890 = India GS1 prefix (illustrative demo code)
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    const n = Number(body[i]);
    sum += i % 2 === 0 ? n : n * 3;
  }
  const check = (10 - (sum % 10)) % 10;
  return `${body}${check}`;
}

/** Derive realistic numeric stock quantity aligned with availability status. */
export function getEffectiveStockQty(product: Product): number {
  if (typeof product.stockQty === 'number' && Number.isFinite(product.stockQty)) {
    return Math.max(0, Math.floor(product.stockQty));
  }
  if (product.availability === 'out_of_stock') return 0;
  if (product.availability === 'low_stock') return (hashCode(product.id) % 5) + 2; // 2..6
  return (hashCode(product.id) % 28) + 14; // 14..41
}

export function getEffectiveThreshold(product: Product, defaultThreshold: number): number {
  if (typeof product.lowStockThreshold === 'number' && product.lowStockThreshold >= 1) {
    return Math.floor(product.lowStockThreshold);
  }
  return Math.max(1, Math.floor(defaultThreshold));
}

export function deriveStockStatusFromQty(qty: number, threshold: number): StockStatus {
  if (qty <= 0) return 'out_of_stock';
  if (qty <= threshold) return 'low_stock';
  return 'in_stock';
}

export function enrichProductMetadata(product: Product, defaultThreshold = 8): Product {
  return {
    ...product,
    sku: generateProductSku(product),
    barcode: generateProductBarcode(product),
    stockQty: getEffectiveStockQty(product),
    lowStockThreshold: getEffectiveThreshold(product, defaultThreshold),
  };
}

/**
 * Parse packSize strings like "1 kg", "500 g", "975 ml", "1 L", "120 g"
 * to estimate a normalized per-unit price (₹/kg, ₹/L, or ₹/pack) for comparison.
 */
export function estimateUnitPrice(price: number, packSize: string): string {
  const match = packSize.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(kg|g|gm|gms|l|ltr|litre|ml)\b/);
  if (!match) return `₹${price.toFixed(0)} / pack`;
  const val = Number(match[1]);
  const unit = match[2];
  if (!Number.isFinite(val) || val <= 0) return `₹${price.toFixed(0)} / pack`;

  if (unit === 'kg') {
    return `₹${Math.round(price / val)} / kg`;
  }
  if (unit === 'g' || unit === 'gm' || unit === 'gms') {
    return `₹${Math.round((price / val) * 1000)} / kg`;
  }
  if (unit === 'l' || unit === 'ltr' || unit === 'litre') {
    return `₹${Math.round(price / val)} / L`;
  }
  if (unit === 'ml') {
    return `₹${Math.round((price / val) * 1000)} / L`;
  }
  return `₹${price.toFixed(0)} / pack`;
}

/** Smart related product recommendations scored by category, brand, and price proximity. */
export function getRelatedProducts(target: Product, allProducts: Product[], limit = 4): Product[] {
  const scored = allProducts
    .filter((item) => item.id !== target.id)
    .map((item) => {
      let score = 0;
      if (item.categoryId === target.categoryId) score += 50;
      if (item.brand === target.brand) score += 28;
      const ratio = Math.min(item.price, target.price) / Math.max(item.price, target.price || 1);
      score += ratio * 15;
      if (item.availability === 'in_stock') score += 6;
      if (item.isBestSeller) score += 4;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((entry) => entry.item);
}
