import type { Category, Product, StockStatus } from '../types/store';
import {
  deriveStockStatusFromQty,
  getEffectiveStockQty,
  getEffectiveThreshold,
} from './productMeta';

const CSV_HEADERS = [
  'id',
  'sku',
  'barcode',
  'name',
  'brand',
  'categoryId',
  'price',
  'mrp',
  'packSize',
  'stockQty',
  'lowStockThreshold',
  'availability',
  'isFeatured',
  'isBestSeller',
  'description',
  'keywords',
  'imageUrl',
] as const;

/** Protect exported CSV cells from spreadsheet formula injection. */
function escapeCsvCell(value: string | number | boolean | undefined): string {
  let str = value === undefined || value === null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportProductsToCsv(products: Product[], defaultThreshold: number): string {
  const rows = [CSV_HEADERS.join(',')];
  for (const p of products) {
    rows.push(
      [
        p.id,
        p.sku ?? '',
        p.barcode ?? '',
        p.name,
        p.brand,
        p.categoryId,
        p.price,
        p.mrp ?? '',
        p.packSize,
        getEffectiveStockQty(p),
        getEffectiveThreshold(p, defaultThreshold),
        p.availability,
        p.isFeatured ? 'true' : 'false',
        p.isBestSeller ? 'true' : 'false',
        p.description,
        (p.keywords ?? []).join('|'),
        p.imageUrl && !p.imageUrl.startsWith('data:') ? p.imageUrl : '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return rows.join('\n');
}

export function generateSampleCsvTemplate(defaultCategoryId: string): string {
  const sampleRow = [
    '',
    'KGM-ATT-NEW-901',
    '8901234567890',
    'Sample Chakki Fresh Atta',
    'Aashirvaad',
    defaultCategoryId,
    '245',
    '265',
    '5 kg',
    '18',
    '8',
    'in_stock',
    'false',
    'false',
    'Whole wheat flour pack added via CSV import.',
    'atta|flour|wheat',
    '',
  ];
  return [CSV_HEADERS.join(','), sampleRow.map(escapeCsvCell).join(',')].join('\n');
}

export function triggerCsvDownload(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** RFC-4180 compliant CSV parser handling quoted fields and embedded commas/newlines. */
function parseCsvRows(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    const next = raw[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

export interface CsvImportResult {
  validProducts: Product[];
  errors: string[];
  skipped: number;
  updatedCount: number;
  addedCount: number;
}

const VALID_STOCK: StockStatus[] = ['in_stock', 'low_stock', 'out_of_stock'];

export function parseProductsFromCsv(
  rawCsv: string,
  categories: Category[],
  existingProducts: Product[],
  defaultThreshold: number
): CsvImportResult {
  const rows = parseCsvRows(rawCsv);
  if (rows.length < 2) {
    return {
      validProducts: [],
      errors: ['CSV must include a header row and at least one product row.'],
      skipped: 0,
      updatedCount: 0,
      addedCount: 0,
    };
  }

  const headerRow = rows[0].map((h) => h.trim().replace(/^'/, '').toLowerCase());
  const idx = (col: string) => headerRow.indexOf(col.toLowerCase());

  if (idx('name') === -1 || idx('brand') === -1 || idx('price') === -1) {
    return {
      validProducts: [],
      errors: ['Missing required CSV columns: name, brand, and price are mandatory.'],
      skipped: rows.length - 1,
      updatedCount: 0,
      addedCount: 0,
    };
  }

  const catIdSet = new Set(categories.map((c) => c.id));
  const catByName = new Map(categories.map((c) => [c.name.toLowerCase(), c.id]));
  const existingById = new Map(existingProducts.map((p) => [p.id, p]));
  const existingBySku = new Map(
    existingProducts.filter((p) => p.sku).map((p) => [p.sku!.toLowerCase(), p])
  );

  const validProducts: Product[] = [];
  const errors: string[] = [];
  let updatedCount = 0;
  let addedCount = 0;
  let skipped = 0;
  const nowDate = new Date().toISOString().slice(0, 10);

  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const get = (col: string) => {
      const i = idx(col);
      return i >= 0 ? (cells[i] ?? '').trim().replace(/^'(?=[=+\-@])/, '') : '';
    };

    const name = get('name');
    const brand = get('brand');
    const priceVal = Number(get('price'));
    const mrpRaw = get('mrp');
    const mrpVal = mrpRaw ? Number(mrpRaw) : undefined;
    const packSize = get('packSize') || '1 unit';
    const rawCat = get('categoryId');

    if (name.length < 2) {
      errors.push(`Row ${r + 1}: Product name is required (min 2 characters).`);
      skipped++;
      continue;
    }
    if (brand.length < 2) {
      errors.push(`Row ${r + 1} (${name}): Brand name is required.`);
      skipped++;
      continue;
    }
    if (!Number.isFinite(priceVal) || priceVal <= 0) {
      errors.push(`Row ${r + 1} (${name}): Price must be a positive number.`);
      skipped++;
      continue;
    }
    if (mrpVal !== undefined && (!Number.isFinite(mrpVal) || mrpVal < priceVal)) {
      errors.push(`Row ${r + 1} (${name}): MRP must be greater than or equal to selling price.`);
      skipped++;
      continue;
    }

    let categoryId = categories[0]?.id ?? 'cat-atta';
    if (catIdSet.has(rawCat)) {
      categoryId = rawCat;
    } else if (rawCat && catByName.has(rawCat.toLowerCase())) {
      categoryId = catByName.get(rawCat.toLowerCase())!;
    } else if (rawCat) {
      errors.push(`Row ${r + 1} (${name}): Unknown category "${rawCat}". Mapped to "${categories[0]?.name ?? 'default'}".`);
    }

    const rawStockQty = get('stockQty');
    const stockQty = rawStockQty !== '' && Number.isFinite(Number(rawStockQty))
      ? Math.max(0, Math.floor(Number(rawStockQty)))
      : 15;
    const rawThreshold = get('lowStockThreshold');
    const lowStockThreshold = rawThreshold !== '' && Number.isFinite(Number(rawThreshold))
      ? Math.max(1, Math.floor(Number(rawThreshold)))
      : defaultThreshold;

    const rawAvail = get('availability').toLowerCase() as StockStatus;
    const availability: StockStatus = VALID_STOCK.includes(rawAvail)
      ? rawAvail
      : deriveStockStatusFromQty(stockQty, lowStockThreshold);

    const rawId = get('id');
    const rawSku = get('sku');
    const matchExisting =
      (rawId && existingById.get(rawId)) ||
      (rawSku && existingBySku.get(rawSku.toLowerCase())) ||
      undefined;

    const rawImg = get('imageUrl');
    const safeImg =
      rawImg && (rawImg.startsWith('https://') || rawImg.startsWith('http://'))
        ? rawImg
        : matchExisting?.imageUrl;

    const product: Product = {
      id: matchExisting?.id || rawId || `prod-csv-${Date.now()}-${r}`,
      sku: rawSku || matchExisting?.sku,
      barcode: get('barcode') || matchExisting?.barcode,
      name,
      brand,
      categoryId,
      price: priceVal,
      mrp: mrpVal,
      packSize,
      stockQty,
      lowStockThreshold,
      availability,
      isFeatured: get('isFeatured').toLowerCase() === 'true' || Boolean(matchExisting?.isFeatured && get('isFeatured') === ''),
      isBestSeller: get('isBestSeller').toLowerCase() === 'true' || Boolean(matchExisting?.isBestSeller && get('isBestSeller') === ''),
      description:
        get('description') ||
        matchExisting?.description ||
        `${brand} ${name} (${packSize}) available for in-store pickup.`,
      keywords: get('keywords')
        ? get('keywords').split('|').map((k) => k.trim()).filter(Boolean)
        : matchExisting?.keywords,
      imageUrl: safeImg,
      isSampleData: false,
      updatedAt: nowDate,
    };

    if (matchExisting) updatedCount++;
    else addedCount++;
    validProducts.push(product);
  }

  return { validProducts, errors, skipped, updatedCount, addedCount };
}
