import React, { useMemo, useRef, useState } from 'react';
import { Plus, Edit, Trash2, Search, Eye, EyeOff, UploadCloud, X } from 'lucide-react';
import { useAppData } from '../../../context/DataContext';
import { Service } from '../../../types';
import { Button, Card } from '../../../components/UI';
import { ServiceIcon, SERVICE_ICON_OPTIONS } from '../ServiceIcon';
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

const EMPTY_SERVICE: Partial<Service> = {
  title: '',
  slug: '',
  category: 'Development',
  description: '',
  fullDescription: '',
  priceStart: '',
  icon: 'Globe',
  image: '',
  isActive: true,
  order: 1,
  scope: [],
  deliverables: [],
};

export const ServicesTab: React.FC = () => {
  const { services, addService, updateService, deleteService, uploadFile, showNotification } = useAppData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [form, setForm] = useState<Partial<Service>>(EMPTY_SERVICE);
  const [slugTouched, setSlugTouched] = useState(false);
  const [tempScope, setTempScope] = useState('');
  const [tempDeliverable, setTempDeliverable] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const sortedServices = useMemo(() => {
    return [...services]
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
      .filter((s) => {
        const isActive = s.isActive !== false;
        if (statusFilter === 'active' && !isActive) return false;
        if (statusFilter === 'inactive' && isActive) return false;
        const q = search.toLowerCase();
        return (
          s.title.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
        );
      });
  }, [services, search, statusFilter]);

  const openCreate = () => {
    const nextOrder = services.length > 0 ? Math.max(...services.map((s) => s.order ?? 0)) + 1 : 1;
    setForm({ ...EMPTY_SERVICE, order: nextOrder });
    setSlugTouched(false);
    setTempScope('');
    setTempDeliverable('');
    setModalOpen(true);
  };

  const openEdit = (service: Service) => {
    setForm({
      ...service,
      slug: service.slug || slugify(service.title),
      isActive: service.isActive !== false,
      order: service.order ?? 1,
      scope: service.scope ? [...service.scope] : [],
      deliverables: service.deliverables ? [...service.deliverables] : [],
    });
    setSlugTouched(Boolean(service.slug));
    setTempScope('');
    setTempDeliverable('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title?.trim() || !form.description?.trim()) {
      showNotification('Judul dan deskripsi singkat wajib diisi.', 'error');
      return;
    }

    const payload: Service = {
      id: form.id || '',
      title: form.title.trim(),
      slug: (form.slug || slugify(form.title)).trim(),
      category: form.category?.trim() || 'General',
      description: form.description.trim(),
      fullDescription: form.fullDescription?.trim() || '',
      priceStart: form.priceStart?.trim() || '',
      icon: form.icon || 'Zap',
      image: form.image?.trim() || '',
      isActive: form.isActive !== false,
      order: Number.isFinite(Number(form.order)) ? Number(form.order) : 1,
      scope: form.scope || [],
      deliverables: form.deliverables || [],
    };

    if (payload.id) updateService(payload);
    else addService(payload);

    setModalOpen(false);
  };

  const toggleActive = (service: Service) => {
    updateService({ ...service, isActive: service.isActive === false ? true : false });
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadFile(file);
      setForm((prev) => ({ ...prev, image: url }));
      showNotification('Gambar layanan terkompresi & siap disimpan.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses gambar.';
      showNotification(msg, 'error');
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const addListItem = (field: 'scope' | 'deliverables', value: string, clear: () => void) => {
    if (!value.trim()) return;
    setForm((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), value.trim()],
    }));
    clear();
  };

  const removeListItem = (field: 'scope' | 'deliverables', idx: number) => {
    setForm((prev) => ({
      ...prev,
      [field]: (prev[field] || []).filter((_, i) => i !== idx),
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
              placeholder="Cari layanan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!pl-10"
            />
          </div>
          <AdminSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="sm:w-44"
          >
            <option value="all">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </AdminSelect>
        </div>
        <Button onClick={openCreate} className="!py-2.5 !px-5 text-xs shrink-0">
          <Plus size={16} className="mr-1.5" /> Tambah Layanan
        </Button>
      </div>

      {/* Table / Cards */}
      <Card hoverEffect={false} className="overflow-hidden">
        {sortedServices.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 text-sm">
            Belum ada layanan yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-bold">Urutan</th>
                  <th className="px-4 py-3 font-bold">Layanan</th>
                  <th className="px-4 py-3 font-bold hidden md:table-cell">Kategori</th>
                  <th className="px-4 py-3 font-bold hidden lg:table-cell">Harga Mulai</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedServices.map((service) => {
                  const isActive = service.isActive !== false;
                  return (
                    <tr key={service.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                        #{service.order ?? '-'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand dark:text-brand-light flex items-center justify-center shrink-0 overflow-hidden">
                            {service.image ? (
                              <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
                            ) : (
                              <ServiceIcon name={service.icon} size={18} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate max-w-[240px]">
                              {service.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px]">
                              /{service.slug || slugify(service.title)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell text-slate-600 dark:text-slate-300">
                        {service.category}
                      </td>
                      <td className="px-4 py-3.5 hidden lg:table-cell text-slate-600 dark:text-slate-300">
                        {service.priceStart || 'Custom'}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          variant={isActive ? 'active' : 'inactive'}
                          label={isActive ? 'Aktif' : 'Nonaktif'}
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleActive(service)}
                            title={isActive ? 'Nonaktifkan layanan' : 'Aktifkan layanan'}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand transition-colors"
                          >
                            {isActive ? <Eye size={16} /> : <EyeOff size={16} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(service)}
                            title="Edit layanan"
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(service)}
                            title="Hapus layanan"
                            className="p-2 rounded-lg text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Form Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Layanan' : 'Tambah Layanan Baru'}
        subtitle="Layanan berstatus aktif akan tampil di halaman Home dan Services."
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="!py-2 !px-5">
              Batal
            </Button>
            <Button type="submit" form="service-form" className="!py-2 !px-6">
              {form.id ? 'Simpan Perubahan' : 'Tambah Layanan'}
            </Button>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Judul Layanan" required>
              <AdminInput
                required
                value={form.title || ''}
                onChange={(e) => {
                  const title = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: slugTouched ? prev.slug : slugify(title),
                  }));
                }}
                placeholder="Pembuatan Website Bisnis"
              />
            </AdminField>
            <AdminField label="Slug">
              <AdminInput
                value={form.slug || ''}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                }}
                placeholder="pembuatan-website-bisnis"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <AdminField label="Kategori">
              <AdminInput
                value={form.category || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Development"
              />
            </AdminField>
            <AdminField label="Harga Mulai">
              <AdminInput
                value={form.priceStart || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, priceStart: e.target.value }))}
                placeholder="Mulai Rp 1.500.000"
              />
            </AdminField>
            <AdminField label="Urutan Tampil">
              <AdminInput
                type="number"
                min={1}
                value={form.order ?? 1}
                onChange={(e) => setForm((prev) => ({ ...prev, order: Number(e.target.value) }))}
              />
            </AdminField>
          </div>

          <AdminField label="Deskripsi Singkat" required>
            <AdminTextarea
              required
              rows={2}
              value={form.description || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Ringkasan singkat yang muncul pada kartu layanan..."
            />
          </AdminField>

          <AdminField label="Deskripsi Lengkap">
            <AdminTextarea
              rows={4}
              value={form.fullDescription || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, fullDescription: e.target.value }))}
              placeholder="Detail lengkap layanan saat modal detail dibuka..."
            />
          </AdminField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Ikon Layanan">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand/10 text-brand dark:text-brand-light flex items-center justify-center shrink-0">
                  <ServiceIcon name={form.icon} size={20} />
                </div>
                <AdminSelect
                  value={form.icon || 'Globe'}
                  onChange={(e) => setForm((prev) => ({ ...prev, icon: e.target.value }))}
                >
                  {SERVICE_ICON_OPTIONS.map((iconName) => (
                    <option key={iconName} value={iconName}>
                      {iconName}
                    </option>
                  ))}
                </AdminSelect>
              </div>
            </AdminField>

            <AdminField label="Status Tampil">
              <label className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {form.isActive !== false ? 'Aktif (Tampil di Publik)' : 'Nonaktif (Disembunyikan)'}
                </span>
                <input
                  type="checkbox"
                  checked={form.isActive !== false}
                  onChange={(e) => setForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                  className="accent-brand w-4 h-4"
                />
              </label>
            </AdminField>
          </div>

          <AdminField label="Gambar Layanan (Opsional)" hint="Tempel URL gambar atau unggah file (otomatis dikompresi maks ~380 KB agar tersimpan permanen di mode lokal).">
            <div className="flex flex-col sm:flex-row gap-2">
              <AdminInput
                value={form.image || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, image: e.target.value }))}
                placeholder="https://..."
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={isUploading}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-brand shrink-0"
              >
                <UploadCloud size={16} /> {isUploading ? 'Memproses...' : 'Upload'}
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUploadImage} />
            </div>
            {form.image && (
              <div className="mt-2 relative w-40 h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, image: '' }))}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white hover:bg-red-600"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </AdminField>

          {/* Scope & Deliverables */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Scope Pekerjaan">
              <div className="flex gap-2">
                <AdminInput
                  value={tempScope}
                  onChange={(e) => setTempScope(e.target.value)}
                  placeholder="Tambah item scope..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addListItem('scope', tempScope, () => setTempScope(''));
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addListItem('scope', tempScope, () => setTempScope(''))}
                  className="!py-2 !px-3"
                >
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(form.scope || []).map((item, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs px-2.5 py-1 rounded-lg">
                    {item}
                    <button type="button" onClick={() => removeListItem('scope', idx)} className="text-slate-400 hover:text-red-500">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </AdminField>

            <AdminField label="Deliverables / Output">
              <div className="flex gap-2">
                <AdminInput
                  value={tempDeliverable}
                  onChange={(e) => setTempDeliverable(e.target.value)}
                  placeholder="Tambah deliverable..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addListItem('deliverables', tempDeliverable, () => setTempDeliverable(''));
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addListItem('deliverables', tempDeliverable, () => setTempDeliverable(''))}
                  className="!py-2 !px-3"
                >
                  <Plus size={16} />
                </Button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(form.deliverables || []).map((item, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs px-2.5 py-1 rounded-lg">
                    {item}
                    <button type="button" onClick={() => removeListItem('deliverables', idx)} className="text-slate-400 hover:text-red-500">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            </AdminField>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Hapus Layanan"
        message={`Yakin ingin menghapus layanan "${deleteTarget?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        onConfirm={() => {
          if (deleteTarget) deleteService(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
