import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { categoryService, productService, uploadService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { formatPrice } from '../../lib/format';
import { FALLBACK_PHONE_IMAGE } from '../../lib/utils';
import { Product, ProductImage } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';

interface ProductFormState {
  name: string;
  brand: string;
  category: string;
  sku: string;
  price: string;
  originalPrice: string;
  stock: string;
  shortDescription: string;
  description: string;
  images: ProductImage[];
  imageUrlInput: string;
  storageText: string;
  colorsText: string;
  specsText: string;
  isFeatured: boolean;
  isHotDeal: boolean;
  isActive: boolean;
}

const emptyForm: ProductFormState = {
  name: '',
  brand: '',
  category: '',
  sku: '',
  price: '',
  originalPrice: '',
  stock: '10',
  shortDescription: '',
  description: '',
  images: [],
  imageUrlInput: '',
  storageText: '128GB, 256GB',
  colorsText: 'Black:#171717, Silver:#C0C0C0',
  specsText: 'Display: 6.7-inch AMOLED 120Hz\nBattery: 5000mAh',
  isFeatured: false,
  isHotDeal: false,
  isActive: true,
};

export const AdminProductsPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState<ProductFormState>(emptyForm);

  const productsQuery = useQuery({
    queryKey: ['admin', 'products', search],
    queryFn: () => productService.list({ search: search || undefined, includeInactive: true, limit: 50 }),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories', 'all'],
    queryFn: () => categoryService.list(true),
  });

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editingId ? productService.update(editingId, payload) : productService.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setModalOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      showToast(editingId ? 'Product updated!' : 'Product created!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: productService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      showToast('Product deleted', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const openEdit = (p: Product) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      brand: p.brand,
      category: typeof p.category === 'object' ? p.category._id : p.category,
      sku: p.sku,
      price: String(p.price),
      originalPrice: String(p.originalPrice),
      stock: String(p.stock),
      shortDescription: p.shortDescription || '',
      description: p.description,
      images: p.images || [],
      imageUrlInput: '',
      storageText: (p.storageOptions || []).join(', '),
      colorsText: (p.colors || []).map((c) => `${c.name}:${c.hex}`).join(', '),
      specsText: (p.specifications || []).map((s) => `${s.label}: ${s.value}`).join('\n'),
      isFeatured: p.isFeatured,
      isHotDeal: p.isHotDeal,
      isActive: p.isActive,
    });
    setModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    try {
      const uploaded = await uploadService.uploadImages(files, 'products');
      setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
      showToast(`${uploaded.length} image(s) uploaded to Cloudinary!`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const colors = form.colorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((pair) => {
        const [name, hex] = pair.split(':').map((x) => x.trim());
        return { name, hex: hex || '#171717' };
      });

    const storageOptions = form.storageText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const specifications = form.specsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const idx = line.indexOf(':');
        if (idx === -1) return null;
        return { label: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
      })
      .filter(Boolean);

    saveMutation.mutate({
      name: form.name,
      brand: form.brand,
      category: form.category,
      sku: form.sku,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice || form.price),
      stock: Number(form.stock),
      shortDescription: form.shortDescription,
      description: form.description,
      images: form.images,
      colors,
      storageOptions,
      specifications,
      isFeatured: form.isFeatured,
      isHotDeal: form.isHotDeal,
      isActive: form.isActive,
    });
  };

  const products = productsQuery.data?.products || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#171717]">Products</h2>
          <p className="text-sm text-[#858585]">Manage catalog, inventory, pricing & images</p>
        </div>
        <Button
          onClick={() => {
            setEditingId(null);
            setForm({
              ...emptyForm,
              category: categoriesQuery.data?.[0]?._id || '',
            });
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <Input
          placeholder="Search by product name, brand, or SKU..."
          leftIcon={<Search className="h-4 w-4" />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[760px]">
          <thead>
            <tr className="border-b border-[#EAEAEA] text-xs uppercase text-[#858585]">
              <th className="p-4 font-bold">Product</th>
              <th className="p-4 font-bold">Brand / SKU</th>
              <th className="p-4 font-bold">Price</th>
              <th className="p-4 font-bold">Stock</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEA]">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-[#F7F7F7]/60">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images?.[0]?.url || FALLBACK_PHONE_IMAGE}
                      alt={p.name}
                      className="h-12 w-12 rounded-xl bg-[#F7F7F7] object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-[#171717] truncate max-w-[220px]">{p.name}</p>
                      <div className="flex gap-1 mt-0.5">
                        {p.isFeatured && <Badge variant="dark">Featured</Badge>}
                        {p.isHotDeal && <Badge variant="orange">Hot Deal</Badge>}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <p className="font-semibold text-[#171717]">{p.brand}</p>
                  <p className="text-xs text-[#858585]">{p.sku}</p>
                </td>
                <td className="p-4">
                  <p className="font-extrabold text-[#171717]">{formatPrice(p.price)}</p>
                  {p.originalPrice > p.price && (
                    <p className="text-xs text-[#858585] line-through">{formatPrice(p.originalPrice)}</p>
                  )}
                </td>
                <td className="p-4">
                  <Badge variant={p.stock === 0 ? 'danger' : p.stock <= 5 ? 'warning' : 'success'}>
                    {p.stock} units
                  </Badge>
                </td>
                <td className="p-4">
                  <Badge variant={p.isActive ? 'success' : 'neutral'}>
                    {p.isActive ? 'Active' : 'Hidden'}
                  </Badge>
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      onClick={() => openEdit(p)}
                      className="h-8 w-8 rounded-lg bg-[#F7F7F7] hover:bg-[#171717] hover:text-white flex items-center justify-center transition-colors"
                      aria-label="Edit product"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${p.name}"?`)) {
                          deleteMutation.mutate(p._id);
                        }
                      }}
                      className="h-8 w-8 rounded-lg bg-red-50 text-red-600 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors"
                      aria-label="Delete product"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!productsQuery.isLoading && products.length === 0 && (
          <p className="p-10 text-center text-sm text-[#858585]">No products found.</p>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Product Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Brand" required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">Category</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-11 rounded-xl border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#FF5A1F] focus:outline-none"
              >
                <option value="">Select category</option>
                {categoriesQuery.data?.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <Input label="SKU" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value.toUpperCase() })} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Input label="Price (₹)" type="number" required min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <Input label="Original Price (₹)" type="number" required min="0" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} />
            <Input label="Stock Qty" type="number" required min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>

          <Input label="Short Description" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />

          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1.5">Full Description</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#EAEAEA] p-3 text-sm focus:border-[#FF5A1F] focus:outline-none"
            />
          </div>

          {/* Images: Cloudinary Upload + Direct URL */}
          <div className="rounded-2xl bg-[#F7F7F7] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#171717]">Product Images</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer rounded-xl bg-[#171717] text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#FF5A1F] transition-colors">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Upload to Cloudinary'}
                <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" disabled={uploading} />
              </label>
            </div>
            <div className="flex gap-2">
              <input
                placeholder="Or paste image URL (https://...)"
                value={form.imageUrlInput}
                onChange={(e) => setForm({ ...form, imageUrlInput: e.target.value })}
                className="flex-1 h-9 rounded-xl border border-[#EAEAEA] bg-white px-3 text-xs focus:border-[#FF5A1F] focus:outline-none"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!form.imageUrlInput.trim()) return;
                  setForm((prev) => ({
                    ...prev,
                    images: [...prev.images, { url: prev.imageUrlInput.trim(), alt: prev.name }],
                    imageUrlInput: '',
                  }));
                }}
              >
                Add URL
              </Button>
            </div>
            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.images.map((img, i) => (
                  <div key={img.url + i} className="relative h-16 w-16 rounded-xl overflow-hidden border border-[#EAEAEA] bg-white">
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          images: prev.images.filter((_, idx) => idx !== i),
                        }))
                      }
                      className="absolute top-0.5 right-0.5 h-5 w-5 rounded-full bg-black/70 text-white flex items-center justify-center"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Colors (Name:#hex, comma separated)"
              value={form.colorsText}
              onChange={(e) => setForm({ ...form, colorsText: e.target.value })}
            />
            <Input
              label="Storage Options (comma separated)"
              value={form.storageText}
              onChange={(e) => setForm({ ...form, storageText: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1.5">
              Specifications (One per line: Label: Value)
            </label>
            <textarea
              rows={3}
              value={form.specsText}
              onChange={(e) => setForm({ ...form, specsText: e.target.value })}
              className="w-full rounded-xl border border-[#EAEAEA] p-3 text-xs font-mono focus:border-[#FF5A1F] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            {[
              { key: 'isFeatured', label: 'Featured' },
              { key: 'isHotDeal', label: 'Hot Deal' },
              { key: 'isActive', label: 'Active (Visible)' },
            ].map((item) => (
              <label key={item.key} className="inline-flex items-center gap-2 text-xs font-bold text-[#171717]">
                <input
                  type="checkbox"
                  checked={Boolean(form[item.key as keyof ProductFormState])}
                  onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#FF5A1F]"
                />
                {item.label}
              </label>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#EAEAEA]">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saveMutation.isPending}>
              {editingId ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
