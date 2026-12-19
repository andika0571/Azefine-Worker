import React, { useMemo, useRef, useState } from 'react';
import { Plus, Edit, Trash2, Search, Star, UploadCloud, X, Eye, FileEdit } from 'lucide-react';
import { useAppData } from '../../../context/DataContext';
import { Product } from '../../../types';
import { Button, Card } from '../../../components/UI';
import { slugify } from '../../utils/slug';
import {
  AdminField,
  AdminInput,
  AdminModal,
  AdminSelect,
  AdminTextarea,
  ConfirmDialog,
  StatusBadge,
} from './AdminPrimitives';

const EMPTY_PRODUCT: Partial<Product> = {
  name: '',
  slug: '',
  sku: '',
  category: 'Hardware',
  description: '',
  regularPrice: 0,
  promoPrice: undefined,
  stock: 0,
  images: [],
  specifications: [],
  seo: { title: '', description: '' },
  status: 'draft',
  featured: false,
};

const formatRupiah = (num: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);

export const ProductsTab: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, uploadFile, showNotification } = useAppData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [form, setForm] = useState<Partial<Product>>(EMPTY_PRODUCT);
  const [slugTouched, setSlugTouched] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [specLabel, setSpecLabel] = useState('');
  const [specValue, setSpecValue] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const filteredProducts = useMemo(() => {
    const q = search.toLowerCase();
    return products.filter((p) => {
      if (statusFilter === 'published' && p.status !== 'published') return false;
      if (statusFilter === 'draft' && p.status === 'published') return false;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter]);

  const openCreate = () => {
    setForm({ ...EMPTY_PRODUCT, images: [], specifications: [], seo: { title: '', description: '' } });
    setSlugTouched(false);
    setImageUrlInput('');
    setSpecLabel('');
    setSpecValue('');
    setModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setForm({
      ...product,
      slug: product.slug || slugify(product.name),
      images: product.images ? [...product.images] : [],
      specifications: product.specifications ? [...product.specifications] : [],
      seo: product.seo || { title: '', description: '' },
      status: product.status === 'published' ? 'published' : 'draft',
      featured: Boolean(product.featured),
    });
    setSlugTouched(Boolean(product.slug));
    setImageUrlInput('');
    setSpecLabel('');
    setSpecValue('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const regularPrice = Number(form.regularPrice);
    const promoPrice = form.promoPrice ? Number(form.promoPrice) : undefined;
    if (!form.name?.trim() || !Number.isFinite(regularPrice) || regularPrice <= 0) {
      showNotification('Nama produk dan harga normal (> 0) wajib diisi.', 'error');
      return;
    }
    if (promoPrice !== undefined && promoPrice >= regularPrice) {
      showNotification('Harga promo harus lebih kecil dari harga normal.', 'error');
      return;
    }

    const payload: Product = {
      id: form.id || '',
      name: form.name.trim(),
      slug: (form.slug || slugify(form.name)).trim(),
      sku: form.sku?.trim() || '',
      category: form.category?.trim() || 'General',
      description: form.description?.trim() || '',
      regularPrice,
      promoPrice,
      stock: Number.isFinite(Number(form.stock)) ? Math.max(0, Number(form.stock)) : 0,
      images: form.images && form.images.length > 0 ? form.images : ['https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=500&q=60'],
      specifications: form.specifications || [],
      seo: {
        title: form.seo?.title?.trim() || form.name.trim(),
        description: form.seo?.description?.trim() || '',
      },
      status: form.status === 'published' ? 'published' : 'draft',
      featured: Boolean(form.featured),
    };

    if (payload.id) updateProduct(payload);
    else addProduct(payload);

    setModalOpen(false);
  };

  const toggleStatus = (product: Product) => {
    const nextStatus = product.status === 'published' ? 'draft' : 'published';
    updateProduct({ ...product, status: nextStatus });
  };

  const toggleFeatured = (product: Product) => {
    updateProduct({ ...product, featured: !product.featured });
  };

  const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setIsUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const url = await uploadFile(file);
        uploaded.push(url);
      }
      setForm((prev) => ({ ...prev, images: [...(prev.images || []), ...uploaded] }));
      showNotification(`${uploaded.length} gambar terkompresi & siap disimpan.`, 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses gambar.';
      showNotification(msg, 'error');
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const addImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setForm((prev) => ({ ...prev, images: [...(prev.images || []), imageUrlInput.trim()] }));
    setImageUrlInput('');
  };

  const removeImage = (idx: number) => {
    setForm((prev) => ({ ...prev, images: (prev.images || []).filter((_, i) => i !== idx) }));
  };

  const addSpec = () => {
    if (!specLabel.trim() || !specValue.trim()) return;
    setForm((prev) => ({
      ...prev,
      specifications: [...(prev.specifications || []), { label: specLabel.trim(), value: specValue.trim() }],
    }));
    setSpecLabel('');
    setSpecValue('');
  };

  const removeSpec = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      specifications: (prev.specifications || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <AdminInput
              placeholder="Cari produk, kategori, SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!pl-10"
            />
          </div>
          <AdminSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
            className="sm:w-44"
          >
            <option value="all">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </AdminSelect>
        </div>
        <Button onClick={openCreate} className="!py-2.5 !px-5 text-xs shrink-0">
          <Plus size={16} className="mr-1.5" /> Tambah Produk
        </Button>
      </div>

      {/* Product Table */}
      <Card hoverEffect={false} className="overflow-hidden">
        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 text-sm">
            Belum ada produk yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-bold">Produk</th>
                  <th className="px-4 py-3 font-bold hidden md:table-cell">Kategori</th>
                  <th className="px-4 py-3 font-bold">Harga</th>
                  <th className="px-4 py-3 font-bold hidden sm:table-cell">Stok</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                          <img
                            src={product.images?.[0] || 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=200&q=60'}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate max-w-[240px] flex items-center gap-1.5">
                            {product.name}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            {product.sku && (
                              <span className="text-[11px] font-mono text-slate-400">{product.sku}</span>
                            )}
                            {product.featured && <StatusBadge variant="featured" label="Unggulan" />}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 hidden md:table-cell text-slate-600 dark:text-slate-300">
                      {product.category}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {formatRupiah(product.promoPrice || product.regularPrice)}
                      </div>
                      {product.promoPrice && (
                        <div className="text-[11px] text-slate-400 line-through">
                          {formatRupiah(product.regularPrice)}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <span className={`font-bold ${product.stock <= 2 ? 'text-red-500' : 'text-slate-700 dark:text-slate-300'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        variant={product.status === 'published' ? 'published' : 'draft'}
                        label={product.status === 'published' ? 'Published' : 'Draft'}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => toggleFeatured(product)}
                          title={product.featured ? 'Hapus dari unggulan' : 'Jadikan unggulan'}
                          className={`p-2 rounded-lg transition-colors ${
                            product.featured
                              ? 'text-accent bg-accent/10'
                              : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-accent'
                          }`}
                        >
                          <Star size={16} className={product.featured ? 'fill-accent' : ''} />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(product)}
                          title={product.status === 'published' ? 'Ubah ke Draft' : 'Publikasikan'}
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand transition-colors"
                        >
                          {product.status === 'published' ? <Eye size={16} /> : <FileEdit size={16} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          title="Edit produk"
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand transition-colors"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          title="Hapus produk"
                          className="p-2 rounded-lg text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Form Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Produk' : 'Tambah Produk Baru'}
        subtitle="Hanya produk berstatus Published yang muncul di halaman Home dan Toko."
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="!py-2 !px-5">
              Batal
            </Button>
            <Button type="submit" form="product-form" className="!py-2 !px-6">
              {form.id ? 'Simpan Perubahan' : 'Tambah Produk'}
            </Button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Nama Produk" required>
              <AdminInput
                required
                value={form.name || ''}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name,
                    slug: slugTouched ? prev.slug : slugify(name),
                  }));
                }}
                placeholder="Laptop Dell Latitude 7490"
              />
            </AdminField>
            <AdminField label="Slug">
              <AdminInput
                value={form.slug || ''}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                }}
                placeholder="laptop-dell-latitude-7490"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <AdminField label="Kategori">
              <AdminInput
                value={form.category || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Hardware"
              />
            </AdminField>
            <AdminField label="SKU">
              <AdminInput
                value={form.sku || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, sku: e.target.value }))}
                placeholder="LAP-001"
              />
            </AdminField>
            <AdminField label="Stok">
              <AdminInput
                type="number"
                min={0}
                value={form.stock ?? 0}
                onChange={(e) => setForm((prev) => ({ ...prev, stock: Number(e.target.value) }))}
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Harga Normal (IDR)" required>
              <AdminInput
                type="number"
                min={1}
                required
                value={form.regularPrice || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, regularPrice: Number(e.target.value) }))}
                placeholder="5500000"
              />
            </AdminField>
            <AdminField label="Harga Promo (Opsional)" hint="Kosongkan jika tidak sedang diskon">
              <AdminInput
                type="number"
                min={0}
                value={form.promoPrice ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    promoPrice: e.target.value === '' ? undefined : Number(e.target.value),
                  }))
                }
                placeholder="4950000"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField label="Status Publikasi">
              <AdminSelect
                value={form.status === 'published' ? 'published' : 'draft'}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as 'draft' | 'published' }))}
              >
                <option value="draft">Draft (Disembunyikan)</option>
                <option value="published">Published (Tampil di Toko)</option>
              </AdminSelect>
            </AdminField>

            <AdminField label="Label Unggulan">
              <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2">
                  <Star size={15} className={form.featured ? 'text-accent fill-accent' : 'text-slate-400'} />
                  Produk Unggulan
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(form.featured)}
                  onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
                  className="accent-brand w-4 h-4"
                />
              </label>
            </AdminField>
          </div>

          <AdminField label="Deskripsi Produk">
            <AdminTextarea
              rows={4}
              value={form.description || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Jelaskan kondisi, garansi, dan keunggulan produk..."
            />
          </AdminField>

          <AdminField label="Gambar Produk" hint="Tambahkan URL gambar atau unggah file (otomatis dikompresi maks ~380 KB agar tersimpan permanen di mode lokal).">
            <div className="flex flex-col sm:flex-row gap-2">
              <AdminInput
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addImageUrl();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addImageUrl} className="!py-2 !px-4 text-xs shrink-0">
                Tambah URL
              </Button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-brand shrink-0"
              >
                <UploadCloud size={15} /> {isUploading ? 'Memproses...' : 'Upload'}
              </button>
              <input ref={fileRef} type="file" multiple accept="image/*" className="hidden" onChange={handleUploadImages} />
            </div>
            {(form.images || []).length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mt-3">
                {(form.images || []).map((img, idx) => (
                  <div key={idx} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                    <img src={img} alt={`Gambar ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white hover:bg-red-600"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </AdminField>

          <AdminField label="Spesifikasi (Opsional)">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
              <AdminInput
                value={specLabel}
                onChange={(e) => setSpecLabel(e.target.value)}
                placeholder="Label (mis. RAM)"
              />
              <AdminInput
                value={specValue}
                onChange={(e) => setSpecValue(e.target.value)}
                placeholder="Nilai (mis. 16GB DDR4)"
              />
              <Button type="button" variant="outline" onClick={addSpec} className="!py-2 !px-3">
                <Plus size={16} />
              </Button>
            </div>
            {(form.specifications || []).length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {(form.specifications || []).map((spec, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs px-2.5 py-1 rounded-lg">
                    <strong>{spec.label}:</strong> {spec.value}
                    <button type="button" onClick={() => removeSpec(idx)} className="text-slate-400 hover:text-red-500">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </AdminField>
        </form>
      </AdminModal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Hapus Produk"
        message={`Yakin ingin menghapus produk "${deleteTarget?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        onConfirm={() => {
          if (deleteTarget) deleteProduct(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
