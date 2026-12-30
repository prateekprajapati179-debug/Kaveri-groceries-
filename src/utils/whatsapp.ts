import type { Language, Product, StockStatus } from '../types/store';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function sanitizePhoneDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = sanitizePhoneDigits(whatsappNumber);
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildProductEnquiryMessage(product: Product, storeName: string): string {
  const skuPart = product.sku ? ` [SKU: ${product.sku}]` : '';
  return `Hello ${storeName}, I want to enquire about ${product.name} (${product.brand}), ${product.packSize}${skuPart} (Listed demo price: ${formatINR(product.price)}). Please confirm its current availability and price.`;
}

export function buildOutOfStockEnquiryMessage(product: Product, storeName: string): string {
  const skuPart = product.sku ? ` [SKU: ${product.sku}]` : '';
  return `Hello ${storeName}, ${product.name} (${product.brand}, ${product.packSize})${skuPart} is marked Out of Stock on your online catalogue. Could you please let me know when it will be restocked or suggest an alternative?`;
}

export function buildGeneralEnquiryMessage(storeName: string): string {
  return `Hello ${storeName}, I visited your online product catalogue and would like to enquire about product availability and store timings.`;
}

export function getStockLabel(status: StockStatus, language: Language = 'en'): string {
  if (language === 'hi') {
    switch (status) {
      case 'in_stock':
        return 'उपलब्ध';
      case 'low_stock':
        return 'सीमित स्टॉक';
      case 'out_of_stock':
        return 'स्टॉक समाप्त';
    }
  }
  switch (status) {
    case 'in_stock':
      return 'In Stock';
    case 'low_stock':
      return 'Limited Stock';
    case 'out_of_stock':
      return 'Out of Stock';
  }
}

export function getStockClass(status: StockStatus): string {
  switch (status) {
    case 'in_stock':
      return 'text-[#065F46]';
    case 'low_stock':
      return 'text-[#9A6B16]';
    case 'out_of_stock':
      return 'text-[#991B1B]';
  }
}

export function isValidImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('data:image/')) return true;
  if (url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
