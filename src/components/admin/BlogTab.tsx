import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Eye,
  FileEdit,
  UploadCloud,
  X,
  Heading2,
  Bold,
  List,
  Image as ImageIcon,
} from 'lucide-react';
import { useAppData } from '../../../context/DataContext';
import { BlogPost } from '../../../types';
import { Button, Card } from '../../../components/UI';
import { MarkdownRenderer } from '../MarkdownRenderer';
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

const EMPTY_POST: Partial<BlogPost> = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  author: 'Admin Azefine',
  category: 'Business',
  tags: [],
  imageUrl: '',
  date: new Date().toISOString().split('T')[0],
  status: 'draft',
};

export const BlogTab: React.FC = () => {
  const { posts, addPost, updatePost, deletePost, user, uploadFile, showNotification } = useAppData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<Partial<BlogPost>>(EMPTY_POST);
  const [slugTouched, setSlugTouched] = useState(false);
  const [tempTag, setTempTag] = useState('');
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingInline, setIsUploadingInline] = useState(false);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const inlineImageInputRef = useRef<HTMLInputElement>(null);
  const contentRef = useRef<HTMLTextAreaElement>(null);

  const categories = useMemo(
    () => Array.from(new Set(posts.map((p) => p.category).filter(Boolean))),
    [posts]
  );

  const filteredPosts = useMemo(() => {
    const q = search.toLowerCase();
    return [...posts]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .filter((p) => {
        const status = p.status || 'published';
        if (statusFilter !== 'all' && status !== statusFilter) return false;
        if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
        return (
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.author.toLowerCase().includes(q)
        );
      });
  }, [posts, search, statusFilter, categoryFilter]);

  const openCreate = () => {
    setForm({
      ...EMPTY_POST,
      author: user?.name || 'Admin Azefine',
      date: new Date().toISOString().split('T')[0],
      tags: [],
      status: 'draft',
    });
    setSlugTouched(false);
    setEditorMode('write');
    setTempTag('');
    setModalOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setForm({
      ...post,
      slug: post.slug || slugify(post.title),
      status: post.status || 'published',
      tags: post.tags ? [...post.tags] : [],
    });
    setSlugTouched(Boolean(post.slug));
    setEditorMode('write');
    setTempTag('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title?.trim() || !form.content?.trim()) {
      showNotification('Judul dan konten artikel wajib diisi.', 'error');
      return;
    }

    const payload: BlogPost = {
      id: form.id || '',
      title: form.title.trim(),
      slug: (form.slug || slugify(form.title)).trim(),
      excerpt: form.excerpt?.trim() || form.content.trim().slice(0, 140),
      content: form.content,
      date: form.date || new Date().toISOString().split('T')[0],
      author: form.author?.trim() || user?.name || 'Admin Azefine',
      category: form.category?.trim() || 'General',
      tags: form.tags || [],
      imageUrl: form.imageUrl?.trim() || '',
      status: form.status === 'published' ? 'published' : 'draft',
    };

    if (payload.id) updatePost(payload);
    else addPost(payload);

    setModalOpen(false);
  };

  const toggleStatus = (post: BlogPost) => {
    const nextStatus = (post.status || 'published') === 'published' ? 'draft' : 'published';
    updatePost({ ...post, status: nextStatus });
  };

  const insertAtCursor = (snippet: string) => {
    const el = contentRef.current;
    const current = form.content || '';
    if (!el) {
      setForm((prev) => ({ ...prev, content: current + snippet }));
      return;
    }
    const start = el.selectionStart ?? current.length;
    const end = el.selectionEnd ?? current.length;
    const updated = current.slice(0, start) + snippet + current.slice(end);
    setForm((prev) => ({ ...prev, content: updated }));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    }, 0);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingCover(true);
    try {
      const url = await uploadFile(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
      showNotification('Cover image terkompresi & siap disimpan.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses cover image.';
      showNotification(msg, 'error');
    } finally {
      setIsUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingInline(true);
    try {
      const url = await uploadFile(file);
      insertAtCursor(`\n![${file.name}](${url})\n`);
      showNotification('Gambar terkompresi disisipkan ke konten Markdown.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal memproses gambar.';
      showNotification(msg, 'error');
    } finally {
      setIsUploadingInline(false);
      if (inlineImageInputRef.current) inlineImageInputRef.current.value = '';
    }
  };

  const addTag = () => {
    const clean = tempTag.trim();
    if (!clean) return;
    if (!(form.tags || []).includes(clean)) {
      setForm((prev) => ({ ...prev, tags: [...(prev.tags || []), clean] }));
    }
    setTempTag('');
  };

  const removeTag = (idx: number) => {
    setForm((prev) => ({ ...prev, tags: (prev.tags || []).filter((_, i) => i !== idx) }));
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <AdminInput
              placeholder="Cari judul, ringkasan, penulis..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="!pl-10"
            />
          </div>
          <AdminSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'published' | 'draft')}
            className="sm:w-40"
          >
            <option value="all">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </AdminSelect>
          <AdminSelect
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="sm:w-44"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </AdminSelect>
        </div>
        <Button onClick={openCreate} className="!py-2.5 !px-5 text-xs shrink-0">
          <Plus size={16} className="mr-1.5" /> Tulis Artikel
        </Button>
      </div>

      {/* Posts Table */}
      <Card hoverEffect={false} className="overflow-hidden">
        {filteredPosts.length === 0 ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 text-sm">
            Belum ada artikel yang sesuai filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 font-bold">Artikel</th>
                  <th className="px-4 py-3 font-bold hidden md:table-cell">Kategori</th>
                  <th className="px-4 py-3 font-bold hidden sm:table-cell">Tanggal</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 font-bold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredPosts.map((post) => {
                  const status = post.status || 'published';
                  return (
                    <tr key={post.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                            {post.imageUrl ? (
                              <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <ImageIcon size={16} />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate max-w-[260px]">
                              {post.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                              /{post.slug || slugify(post.title)} • {post.author}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 hidden md:table-cell text-slate-600 dark:text-slate-300">
                        {post.category}
                      </td>
                      <td className="px-4 py-3.5 hidden sm:table-cell text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {post.date}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge
                          variant={status === 'published' ? 'published' : 'draft'}
                          label={status === 'published' ? 'Published' : 'Draft'}
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleStatus(post)}
                            title={status === 'published' ? 'Jadikan Draft' : 'Publikasikan'}
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand transition-colors"
                          >
                            {status === 'published' ? <Eye size={16} /> : <FileEdit size={16} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(post)}
                            title="Edit artikel"
                            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand transition-colors"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(post)}
                            title="Hapus artikel"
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

      {/* WordPress-style Editor Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Artikel' : 'Tulis Artikel Baru'}
        subtitle="Gunakan Markdown untuk format teks, subjudul, daftar, dan gambar inline."
        size="xl"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)} className="!py-2 !px-5">
              Batal
            </Button>
            <Button type="submit" form="blog-form" className="!py-2 !px-6">
              {form.status === 'published' ? 'Simpan & Publikasikan' : 'Simpan Draft'}
            </Button>
          </>
        }
      >
        <form id="blog-form" onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Judul Artikel" required>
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
                placeholder="5 Tanda Bisnis Anda Butuh Sistem ERP"
              />
            </AdminField>
            <AdminField label="Slug (Otomatis dari Judul)">
              <AdminInput
                value={form.slug || ''}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                }}
                placeholder="5-tanda-bisnis-butuh-sistem-erp"
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AdminField label="Kategori">
              <AdminInput
                value={form.category || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
                placeholder="Business"
              />
            </AdminField>
            <AdminField label="Penulis">
              <AdminInput
                value={form.author || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                placeholder="Admin Azefine"
              />
            </AdminField>
            <AdminField label="Tanggal">
              <AdminInput
                type="date"
                value={form.date || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
              />
            </AdminField>
            <AdminField label="Status">
              <AdminSelect
                value={form.status === 'published' ? 'published' : 'draft'}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value as 'draft' | 'published' }))}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </AdminSelect>
            </AdminField>
          </div>

          <AdminField label="Ringkasan (Excerpt)">
            <AdminTextarea
              rows={2}
              value={form.excerpt || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, excerpt: e.target.value }))}
              placeholder="Ringkasan singkat yang muncul pada daftar artikel..."
            />
          </AdminField>

          {/* Cover Image */}
          <AdminField label="Cover Image" hint="Tempel URL gambar atau unggah file (otomatis dikompresi maks ~380 KB agar tersimpan permanen di mode lokal).">
            <div className="flex flex-col sm:flex-row gap-2">
              <AdminInput
                value={form.imageUrl || ''}
                onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
                placeholder="https://..."
              />
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                disabled={isUploadingCover}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-brand shrink-0"
              >
                <UploadCloud size={15} /> {isUploadingCover ? 'Memproses...' : 'Upload Cover'}
              </button>
              <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
            </div>
            {form.imageUrl && (
              <div className="mt-2 relative w-full max-w-sm h-36 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                <img src={form.imageUrl} alt="Cover preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                  className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white hover:bg-red-600"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </AdminField>

          {/* Markdown Editor + Live Preview */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Konten Artikel (Markdown) <span className="text-red-500">*</span>
              </label>
              <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => setEditorMode('write')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
                    editorMode === 'write'
                      ? 'bg-white dark:bg-slate-900 text-brand shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  Tulis
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode('preview')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors flex items-center gap-1 ${
                    editorMode === 'preview'
                      ? 'bg-white dark:bg-slate-900 text-brand shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                  }`}
                >
                  <Eye size={13} /> Preview
                </button>
              </div>
            </div>

            {editorMode === 'write' ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-slate-50 dark:bg-slate-800">
                <div className="flex flex-wrap items-center gap-1 px-2 py-2 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => insertAtCursor('\n### Subjudul Baru\n')}
                    title="Tambah Subjudul"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Heading2 size={14} /> H3
                  </button>
                  <button
                    type="button"
                    onClick={() => insertAtCursor('**teks tebal**')}
                    title="Teks Tebal"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Bold size={14} /> Bold
                  </button>
                  <button
                    type="button"
                    onClick={() => insertAtCursor('\n- Poin 1\n- Poin 2\n')}
                    title="Daftar Bullet"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <List size={14} /> List
                  </button>
                  <button
                    type="button"
                    onClick={() => insertAtCursor('\n![Deskripsi gambar](https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80)\n')}
                    title="Sisipkan URL Gambar"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <ImageIcon size={14} /> Img URL
                  </button>
                  <button
                    type="button"
                    onClick={() => inlineImageInputRef.current?.click()}
                    disabled={isUploadingInline}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-brand hover:bg-brand/10"
                  >
                    <UploadCloud size={14} /> {isUploadingInline ? 'Upload...' : 'Upload Gambar'}
                  </button>
                  <input
                    ref={inlineImageInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleInlineImageUpload}
                  />
                </div>
                <textarea
                  ref={contentRef}
                  required
                  rows={10}
                  value={form.content || ''}
                  onChange={(e) => setForm((prev) => ({ ...prev, content: e.target.value }))}
                  placeholder="Tulis isi artikel dalam format Markdown..."
                  className="w-full p-4 text-sm font-mono bg-transparent text-slate-900 dark:text-white outline-none resize-y"
                />
              </div>
            ) : (
              <div className="min-h-[260px] p-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                <MarkdownRenderer
                  content={form.content || ''}
                  fallbackAlt={form.title || 'Preview gambar'}
                  emptyMessage="Belum ada konten untuk dipratinjau."
                />
              </div>
            )}
          </div>

          {/* Tags */}
          <AdminField label="Tags">
            <div className="flex gap-2">
              <AdminInput
                value={tempTag}
                onChange={(e) => setTempTag(e.target.value)}
                placeholder="Tambah tag (mis. ERP)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addTag} className="!py-2 !px-4 text-xs shrink-0">
                Tambah
              </Button>
            </div>
            {(form.tags || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {(form.tags || []).map((tag, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs px-2.5 py-1 rounded-full">
                    #{tag}
                    <button type="button" onClick={() => removeTag(idx)} className="text-slate-400 hover:text-red-500">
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
        title="Hapus Artikel"
        message={`Yakin ingin menghapus artikel "${deleteTarget?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        onConfirm={() => {
          if (deleteTarget) deletePost(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
