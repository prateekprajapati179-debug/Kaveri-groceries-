import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import type { Category, Product, StockStatus } from '../../types/store';
import {
  deriveStockStatusFromQty,
  getEffectiveStockQty,
  getEffectiveThreshold,
} from '../../utils/productMeta';
import { ProductVisual } from '../common/ProductVisual';

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  categories: Category[];
  defaultThreshold: number;
  onClose: () => void;
  onSave: (product: Product) => void;
}

export function ProductFormModal({
  open,
  editingProduct,
  categories,
  defaultThreshold,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [packSize, setPackSize] = useState('');
  const [stockQty, setStockQty] = useState('20');
  const [lowStockThreshold, setLowStockThreshold] = useState(String(defaultThreshold));
  const [description, setDescription] = useState('');
  const [storageNote, setStorageNote] = useState('');
  const [availability, setAvailability] = useState<StockStatus>('in_stock');
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setBrand(editingProduct.brand);
      setSku(editingProduct.sku ?? '');
      setBarcode(editingProduct.barcode ?? '');
      setCategoryId(editingProduct.categoryId);
      setPrice(String(editingProduct.price));
      setMrp(editingProduct.mrp ? String(editingProduct.mrp) : '');
      setPackSize(editingProduct.packSize);
      setStockQty(String(getEffectiveStockQty(editingProduct)));
      setLowStockThreshold(String(getEffectiveThreshold(editingProduct, defaultThreshold)));
      setDescription(editingProduct.description);
      setStorageNote(editingProduct.storageNote ?? '');
      setAvailability(editingProduct.availability);
      setIsBestSeller(editingProduct.isBestSeller);
      setIsFeatured(editingProduct.isFeatured);
      setImageUrl(editingProduct.imageUrl ?? '');
    } else {
      setName('');
      setBrand('');
      setSku('');
      setBarcode('');
      setCategoryId(categories[0]?.id ?? 'cat-atta');
      setPrice('');
      setMrp('');
      setPackSize('');
      setStockQty('20');
      setLowStockThreshold(String(defaultThreshold));
      setDescription('');
      setStorageNote('');
      setAvailability('in_stock');
      setIsBestSeller(false);
      setIsFeatured(false);
      setImageUrl('');
    }
    setError('');
  }, [open, editingProduct, categories, defaultThreshold]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 1_200_000) {
      setError('Please choose an image smaller than 1.2 MB for local demo storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    const numericMrp = mrp.trim() ? Number(mrp) : undefined;
    const numericQty = Math.max(0, Math.floor(Number(stockQty) || 0));
    const numericThreshold = Math.max(1, Math.floor(Number(lowStockThreshold) || defaultThreshold));

    if (name.trim().length < 2) {
      setError('Product name must be at least 2 characters.');
      return;
    }
    if (brand.trim().length < 2) {
      setError('Brand name is required.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Please enter a valid positive price in INR.');
      return;
    }
    if (numericMrp !== undefined && (!Number.isFinite(numericMrp) || numericMrp < numericPrice)) {
      setError('MRP should be equal to or greater than the selling price.');
      return;
    }
    if (!packSize.trim()) {
      setError('Pack size is required (e.g., 1 kg, 500 g, 1 L).');
      return;
    }
    if (barcode.trim() && !/^[0-9A-Za-z-]{6,20}$/.test(barcode.trim())) {
      setError('Barcode should be 6–20 alphanumeric digits (e.g., 8901234567890).');
      return;
    }

    const nowDate = new Date().toISOString().slice(0, 10);
    const savedProduct: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      sku: sku.trim() || undefined,
      barcode: barcode.trim() || undefined,
      name: name.trim(),
      brand: brand.trim(),
      categoryId: categoryId || categories[0]?.id || 'cat-atta',
      price: numericPrice,
      mrp: numericMrp,
      packSize: packSize.trim(),
      stockQty: numericQty,
      lowStockThreshold: numericThreshold,
      description:
        description.trim() ||
        `${brand.trim()} ${name.trim()} (${packSize.trim()}) available for in-store purchase.`,
      storageNote: storageNote.trim() || undefined,
      availability,
      isBestSeller,
      isFeatured,
      imageUrl: imageUrl.trim() || undefined,
      isSampleData: editingProduct ? editingProduct.isSampleData : false,
      updatedAt: nowDate,
    };

    onSave(savedProduct);
    onClose();
  };

  const previewProduct: Product = {
    id: editingProduct?.id ?? 'preview',
    name: name.trim() || 'Product Name',
    brand: brand.trim() || 'Brand',
    categoryId: categoryId || categories[0]?.id || 'cat-atta',
    price: Number(price) || 100,
    packSize: packSize.trim() || '1 kg',
    description: '',
    availability,
    isBestSeller,
    isFeatured,
    imageUrl: imageUrl.trim() || undefined,
    isSampleData: false,
    updatedAt: '',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#17261F]/65 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
      onClick={onClose}
    >
      <div
        className="animate-fade-slide max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#E4DCCB] bg-[#FBF8F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E4DCCB] bg-white px-6 py-4">
          <h2 id="product-form-title" className="font-display text-xl font-semibold text-[#064E3B]">
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#52635B] hover:bg-[#F2ECE0] hover:text-[#17261F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="mb-5 rounded-md border border-[#991B1B]/30 bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#991B1B]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            {/* Left Preview & Image Upload */}
            <div className="space-y-4 md:col-span-4">
              <div className="overflow-hidden rounded-lg border border-[#E4DCCB] bg-white">
                <div className="aspect-[4/3] w-full bg-white">
                  <ProductVisual product={previewProduct} className="h-full w-full" />
                </div>
              </div>

              <label className="flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#064E3B]/40 bg-white px-3 text-xs font-semibold text-[#064E3B] transition-colors hover:bg-[#EBF3EF]">
                <ImagePlus className="h-4 w-4" />
                <span>Upload Product Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>

              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="inline-flex w-full items-center justify-center gap-1.5 text-xs font-medium text-[#991B1B] hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Reset to default product photo</span>
                </button>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#17261F]">
                  Direct Image URL
                </label>
                <input
                  type="url"
                  value={imageUrl.startsWith('data:') ? '' : imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 h-9 w-full rounded-md border border-[#E4DCCB] bg-white px-2.5 text-xs focus:border-[#064E3B] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#52635B]">
                  Use a crisp white-background product photograph (JPEG, PNG, or WebP) under 1.2 MB when uploading.
                </p>
              </div>
            </div>

            {/* Right Fields */}
            <div className="space-y-4 md:col-span-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pf-name" className="block text-xs font-semibold text-[#17261F]">
                    Product Name *
                  </label>
                  <input
                    id="pf-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Classic Basmati Rice"
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 text-sm focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pf-brand" className="block text-xs font-semibold text-[#17261F]">
                    Brand *
                  </label>
                  <input
                    id="pf-brand"
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g., India Gate"
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 text-sm focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pf-sku" className="block text-xs font-semibold text-[#17261F]">
                    SKU Code (auto-generated if blank)
                  </label>
                  <input
                    id="pf-sku"
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g., KGM-RIC-IND-004"
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 font-mono text-xs focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pf-barcode" className="block text-xs font-semibold text-[#17261F]">
                    Barcode / EAN-13
                  </label>
                  <input
                    id="pf-barcode"
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="e.g., 8901234567890"
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 font-mono text-xs focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pf-cat" className="block text-xs font-semibold text-[#17261F]">
                    Category *
                  </label>
                  <select
                    id="pf-cat"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 text-sm focus:border-[#064E3B] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pf-pack" className="block text-xs font-semibold text-[#17261F]">
                    Pack Size *
                  </label>
                  <input
                    id="pf-pack"
                    type="text"
                    required
                    value={packSize}
                    onChange={(e) => setPackSize(e.target.value)}
                    placeholder="e.g., 1 kg / 500 ml"
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 text-sm focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pf-price" className="block text-xs font-semibold text-[#17261F]">
                    Selling Price (₹) *
                  </label>
                  <input
                    id="pf-price"
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="268"
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 font-mono text-sm tabular-nums focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pf-mrp" className="block text-xs font-semibold text-[#17261F]">
                    MRP (₹ optional)
                  </label>
                  <input
                    id="pf-mrp"
                    type="number"
                    min="1"
                    step="any"
                    value={mrp}
                    onChange={(e) => setMrp(e.target.value)}
                    placeholder="295"
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 font-mono text-sm tabular-nums focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="pf-qty" className="block text-xs font-semibold text-[#17261F]">
                    Stock Quantity (Units)
                  </label>
                  <input
                    id="pf-qty"
                    type="number"
                    min="0"
                    value={stockQty}
                    onChange={(e) => {
                      setStockQty(e.target.value);
                      const q = Math.max(0, Math.floor(Number(e.target.value) || 0));
                      const th = Math.max(1, Math.floor(Number(lowStockThreshold) || defaultThreshold));
                      setAvailability(deriveStockStatusFromQty(q, th));
                    }}
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 font-mono text-sm tabular-nums focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pf-thresh" className="block text-xs font-semibold text-[#17261F]">
                    Low-Stock Threshold
                  </label>
                  <input
                    id="pf-thresh"
                    type="number"
                    min="1"
                    value={lowStockThreshold}
                    onChange={(e) => {
                      setLowStockThreshold(e.target.value);
                      const q = Math.max(0, Math.floor(Number(stockQty) || 0));
                      const th = Math.max(1, Math.floor(Number(e.target.value) || defaultThreshold));
                      setAvailability(deriveStockStatusFromQty(q, th));
                    }}
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 font-mono text-sm tabular-nums focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="pf-stock" className="block text-xs font-semibold text-[#17261F]">
                    Availability Status
                  </label>
                  <select
                    id="pf-stock"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value as StockStatus)}
                    className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 text-sm focus:border-[#064E3B] focus:outline-none"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Limited Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="pf-desc" className="block text-xs font-semibold text-[#17261F]">
                  Description
                </label>
                <textarea
                  id="pf-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of grain quality, ingredients, or household use..."
                  className="mt-1 w-full rounded-md border border-[#E4DCCB] bg-white px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pf-storage" className="block text-xs font-semibold text-[#17261F]">
                  Storage Note (optional)
                </label>
                <input
                  id="pf-storage"
                  type="text"
                  value={storageNote}
                  onChange={(e) => setStorageNote(e.target.value)}
                  placeholder="e.g., Store in a cool, dry airtight container."
                  className="mt-1 h-10 w-full rounded-md border border-[#E4DCCB] bg-white px-3 text-sm focus:border-[#064E3B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#17261F]">
                  <input
                    type="checkbox"
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                    className="h-4 w-4 accent-[#064E3B]"
                  />
                  Mark as Best-Seller
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#17261F]">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#064E3B]"
                  />
                  Feature on Homepage
                </label>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#E4DCCB] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 items-center justify-center rounded-md border border-[#E4DCCB] bg-white px-4 text-xs font-semibold text-[#17261F] hover:bg-[#F2ECE0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-md bg-[#064E3B] px-5 text-xs font-semibold text-[#FBF8F1] hover:bg-[#065F46]"
            >
              {editingProduct ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
