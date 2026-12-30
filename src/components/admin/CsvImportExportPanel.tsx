import { useState, type ChangeEvent } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet, Upload } from 'lucide-react';
import type { Category, Product } from '../../types/store';
import {
  exportProductsToCsv,
  generateSampleCsvTemplate,
  parseProductsFromCsv,
  triggerCsvDownload,
  type CsvImportResult,
} from '../../utils/csv';

interface CsvImportExportPanelProps {
  products: Product[];
  categories: Category[];
  defaultThreshold: number;
  canImport: boolean;
  onApplyImport: (products: Product[], added: number, updated: number) => void;
  onNotify: (title: string, description?: string, tone?: 'success' | 'info' | 'warning' | 'error') => void;
}

export function CsvImportExportPanel({
  products,
  categories,
  defaultThreshold,
  canImport,
  onApplyImport,
  onNotify,
}: CsvImportExportPanelProps) {
  const [preview, setPreview] = useState<CsvImportResult | null>(null);
  const [fileName, setFileName] = useState('');

  const handleExport = () => {
    const csv = exportProductsToCsv(products, defaultThreshold);
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerCsvDownload(`kaveri-mart-catalogue-${dateStamp}.csv`, csv);
    onNotify('CSV exported', `Downloaded ${products.length} products with SKU, barcode, and stock counts.`);
  };

  const handleDownloadTemplate = () => {
    const csv = generateSampleCsvTemplate(categories[0]?.id ?? 'cat-atta');
    triggerCsvDownload('kaveri-mart-import-template.csv', csv);
    onNotify('Template downloaded', 'Fill in your rows and upload to bulk import.');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      onNotify('Invalid file type', 'Please select a .csv file.', 'warning');
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const result = parseProductsFromCsv(
          reader.result,
          categories,
          products,
          defaultThreshold
        );
        setPreview(result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCommit = () => {
    if (!preview || preview.validProducts.length === 0) return;
    onApplyImport(preview.validProducts, preview.addedCount, preview.updatedCount);
    setPreview(null);
    setFileName('');
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Export */}
        <div className="rounded-xl border border-[#E4DCCB] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-[#064E3B]" />
            <h2 className="font-display text-xl font-semibold text-[#17261F]">
              Export Catalogue CSV
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#52635B]">
            Download all {products.length} products including SKU codes, EAN-13 demo barcodes, selling prices, MRP, pack sizes, stock quantities, and thresholds for Excel or Google Sheets backup.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#064E3B] px-4 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46]"
            >
              <Download className="h-4 w-4 text-[#D1B26D]" />
              <span>Export {products.length} Products (.csv)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-[#E4DCCB] bg-[#FBF8F1] px-4 text-xs font-semibold text-[#17261F] hover:border-[#064E3B]"
            >
              <Download className="h-4 w-4" />
              <span>Sample Template</span>
            </button>
          </div>
        </div>

        {/* Import */}
        <div className="rounded-xl border border-[#E4DCCB] bg-white p-6">
          <div className="flex items-center gap-2.5">
            <Upload className="h-5 w-5 text-[#064E3B]" />
            <h2 className="font-display text-xl font-semibold text-[#17261F]">
              Bulk Import Products (.csv)
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#52635B]">
            Upload a CSV to add new items or update existing products matched by <code className="font-mono text-xs">id</code> or <code className="font-mono text-xs">sku</code>. Rows are validated before applying.
          </p>
          {!canImport ? (
            <div className="mt-4 rounded-md border border-[#B48A3E]/40 bg-[#F6EFD9]/75 px-3.5 py-2.5 text-xs text-[#17261F]">
              <strong>Admin Only:</strong> Staff accounts can export CSV sheets but cannot execute bulk imports.
            </div>
          ) : (
            <div className="mt-5">
              <label className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-[#064E3B]/35 bg-[#FBF8F1] px-4 text-center transition-colors hover:border-[#064E3B] hover:bg-[#EBF3EF]">
                <Upload className="h-5 w-5 text-[#064E3B]" />
                <span className="mt-1.5 text-xs font-semibold text-[#064E3B]">
                  {fileName ? `Loaded: ${fileName}` : 'Choose a CSV file to validate'}
                </span>
                <span className="mt-0.5 text-[11px] text-[#52635B]">
                  Required columns: name, brand, price
                </span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Validation Preview */}
      {preview && (
        <div className="rounded-xl border border-[#E4DCCB] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#17261F]">
                Import Validation Summary
              </h3>
              <p className="mt-1 text-xs text-[#52635B] tabular-nums">
                {preview.addedCount} new · {preview.updatedCount} updates · {preview.skipped} skipped
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setFileName('');
                }}
                className="h-9 rounded-md border border-[#E4DCCB] px-3.5 text-xs font-semibold text-[#52635B]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={preview.validProducts.length === 0}
                onClick={handleCommit}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#064E3B] px-4 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46] disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4 text-[#D1B26D]" />
                <span>Apply {preview.validProducts.length} Valid Row(s)</span>
              </button>
            </div>
          </div>

          {preview.errors.length > 0 && (
            <div className="mt-4 rounded-lg border border-[#991B1B]/25 bg-[#FEF2F2] p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#991B1B]">
                <AlertTriangle className="h-4 w-4" />
                <span>Validation Warnings / Errors ({preview.errors.length})</span>
              </div>
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto text-xs text-[#991B1B]">
                {preview.errors.map((err, i) => (
                  <li key={i}>• {err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
