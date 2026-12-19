import React, { useEffect, useState } from 'react';
import { Save, Globe, Sparkles, Phone, LayoutTemplate, Search, RotateCcw } from 'lucide-react';
import { useAppData } from '../../../context/DataContext';
import { Button, Card } from '../../../components/UI';
import { SiteContent } from '../../../types';
import { AdminField, AdminInput, AdminTextarea } from './AdminPrimitives';

export const SettingsTab: React.FC = () => {
  const { content, updateContent, showNotification } = useAppData();
  const [form, setForm] = useState<SiteContent>(content);

  useEffect(() => {
    setForm(content);
  }, [content]);

  const setField = <K extends keyof SiteContent>(key: K, value: SiteContent[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const setContact = (key: keyof SiteContent['contactInfo'], value: string) => {
    setForm((prev) => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [key]: value,
      },
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.heroTitle.trim()) {
      showNotification('Hero title wajib diisi.', 'error');
      return;
    }
    updateContent({
      brandName: form.brandName?.trim() || 'Azefine',
      brandTagline: form.brandTagline?.trim() || 'Worker',
      heroBadge: form.heroBadge?.trim() || '',
      heroTitle: form.heroTitle.trim(),
      heroSubtitle: form.heroSubtitle.trim(),
      heroPrimaryCta: form.heroPrimaryCta?.trim() || 'Konsultasi Kebutuhan',
      heroSecondaryCta: form.heroSecondaryCta?.trim() || 'Eksplorasi Layanan',
      heroStatGrowthLabel: form.heroStatGrowthLabel?.trim() || 'Growth',
      heroStatGrowthValue: form.heroStatGrowthValue?.trim() || '+125%',
      heroStatStatusLabel: form.heroStatStatusLabel?.trim() || 'Status',
      heroStatStatusValue: form.heroStatStatusValue?.trim() || 'System Optimized',
      finalCtaTitle: form.finalCtaTitle.trim(),
      finalCtaSubtitle: form.finalCtaSubtitle.trim(),
      footerText: form.footerText?.trim() || '',
      footerCopyright: form.footerCopyright?.trim() || '',
      metaTitle: form.metaTitle?.trim() || 'Azefine Worker - Solusi Bisnis & Teknologi',
      metaDescription: form.metaDescription?.trim() || '',
      contactInfo: {
        email: form.contactInfo.email.trim(),
        phone: form.contactInfo.phone.trim(),
        address: form.contactInfo.address.trim(),
        hours: form.contactInfo.hours.trim(),
      },
    });
    showNotification('Pengaturan situs berhasil disimpan dan langsung aktif.', 'success');
  };

  const handleResetChanges = () => {
    setForm(content);
    showNotification('Perubahan yang belum disimpan dikembalikan.', 'info');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white">Identitas & Tampilan Publik</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Perubahan langsung tercermin di Navbar, Home, Kontak, Footer, dan meta SEO halaman.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="outline" onClick={handleResetChanges} className="!py-2 !px-4 text-xs">
            <RotateCcw size={14} className="mr-1.5" /> Reset
          </Button>
          <Button type="submit" className="!py-2 !px-5 text-xs">
            <Save size={14} className="mr-1.5" /> Simpan Pengaturan
          </Button>
        </div>
      </div>

      {/* 1. Identitas Brand */}
      <Card hoverEffect={false} className="p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Globe size={18} className="text-brand" />
          <h4 className="font-bold text-slate-900 dark:text-white">Identitas Brand</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminField label="Nama Brand" hint="Tampil di Navbar dan Footer">
            <AdminInput
              value={form.brandName || ''}
              onChange={(e) => setField('brandName', e.target.value)}
              placeholder="Azefine"
            />
          </AdminField>
          <AdminField label="Tagline / Sub-brand" hint="Label aksen di bawah/samping nama brand">
            <AdminInput
              value={form.brandTagline || ''}
              onChange={(e) => setField('brandTagline', e.target.value)}
              placeholder="Worker"
            />
          </AdminField>
        </div>
      </Card>

      {/* 2. Hero & Statistik Home */}
      <Card hoverEffect={false} className="p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Sparkles size={18} className="text-brand" />
          <h4 className="font-bold text-slate-900 dark:text-white">Hero & Statistik Halaman Utama</h4>
        </div>

        <AdminField label="Badge Atas Hero">
          <AdminInput
            value={form.heroBadge || ''}
            onChange={(e) => setField('heroBadge', e.target.value)}
            placeholder="Solusi Teknologi Terintegrasi"
          />
        </AdminField>

        <AdminField label="Hero Title" required>
          <AdminInput
            required
            value={form.heroTitle}
            onChange={(e) => setField('heroTitle', e.target.value)}
            placeholder="Mitra Strategis untuk Solusi Bisnis & Teknologi"
          />
        </AdminField>

        <AdminField label="Hero Subtitle">
          <AdminTextarea
            rows={3}
            value={form.heroSubtitle}
            onChange={(e) => setField('heroSubtitle', e.target.value)}
            placeholder="Deskripsi singkat di bawah judul utama..."
          />
        </AdminField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminField label="Teks Tombol CTA Utama">
            <AdminInput
              value={form.heroPrimaryCta || ''}
              onChange={(e) => setField('heroPrimaryCta', e.target.value)}
              placeholder="Konsultasi Kebutuhan"
            />
          </AdminField>
          <AdminField label="Teks Tombol CTA Sekunder">
            <AdminInput
              value={form.heroSecondaryCta || ''}
              onChange={(e) => setField('heroSecondaryCta', e.target.value)}
              placeholder="Eksplorasi Layanan"
            />
          </AdminField>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
            Kartu Statistik / Growth di Hero
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <AdminField label="Label Kartu 1">
              <AdminInput
                value={form.heroStatGrowthLabel || ''}
                onChange={(e) => setField('heroStatGrowthLabel', e.target.value)}
                placeholder="Growth"
              />
            </AdminField>
            <AdminField label="Nilai Growth">
              <AdminInput
                value={form.heroStatGrowthValue || ''}
                onChange={(e) => setField('heroStatGrowthValue', e.target.value)}
                placeholder="+125%"
              />
            </AdminField>
            <AdminField label="Label Kartu 2">
              <AdminInput
                value={form.heroStatStatusLabel || ''}
                onChange={(e) => setField('heroStatStatusLabel', e.target.value)}
                placeholder="Status"
              />
            </AdminField>
            <AdminField label="Nilai Status">
              <AdminInput
                value={form.heroStatStatusValue || ''}
                onChange={(e) => setField('heroStatStatusValue', e.target.value)}
                placeholder="System Optimized"
              />
            </AdminField>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminField label="Judul CTA Akhir (Bawah Home)">
            <AdminInput
              value={form.finalCtaTitle}
              onChange={(e) => setField('finalCtaTitle', e.target.value)}
              placeholder="Siap Mengoptimalkan Bisnis Anda?"
            />
          </AdminField>
          <AdminField label="Subjudul CTA Akhir">
            <AdminInput
              value={form.finalCtaSubtitle}
              onChange={(e) => setField('finalCtaSubtitle', e.target.value)}
              placeholder="Jadwalkan sesi konsultasi gratis..."
            />
          </AdminField>
        </div>
      </Card>

      {/* 3. Kontak */}
      <Card hoverEffect={false} className="p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Phone size={18} className="text-brand" />
          <h4 className="font-bold text-slate-900 dark:text-white">Informasi Kontak</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AdminField label="Email Resmi">
            <AdminInput
              type="email"
              value={form.contactInfo.email}
              onChange={(e) => setContact('email', e.target.value)}
              placeholder="hello@azefine.com"
            />
          </AdminField>
          <AdminField label="WhatsApp / Telepon">
            <AdminInput
              value={form.contactInfo.phone}
              onChange={(e) => setContact('phone', e.target.value)}
              placeholder="+62 812-3456-7890"
            />
          </AdminField>
          <AdminField label="Alamat Kantor">
            <AdminTextarea
              rows={2}
              value={form.contactInfo.address}
              onChange={(e) => setContact('address', e.target.value)}
              placeholder="Alamat lengkap kantor..."
            />
          </AdminField>
          <AdminField label="Jam Operasional">
            <AdminInput
              value={form.contactInfo.hours}
              onChange={(e) => setContact('hours', e.target.value)}
              placeholder="Senin - Jumat, 09:00 - 17:00"
            />
          </AdminField>
        </div>
      </Card>

      {/* 4. Footer */}
      <Card hoverEffect={false} className="p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <LayoutTemplate size={18} className="text-brand" />
          <h4 className="font-bold text-slate-900 dark:text-white">Teks Footer</h4>
        </div>
        <AdminField label="Deskripsi Singkat Footer">
          <AdminTextarea
            rows={2}
            value={form.footerText || ''}
            onChange={(e) => setField('footerText', e.target.value)}
            placeholder="Partner IT dan operasional terpercaya..."
          />
        </AdminField>
        <AdminField label="Teks Copyright Footer" hint="Tahun berjalan ditambahkan otomatis di depan teks ini">
          <AdminInput
            value={form.footerCopyright || ''}
            onChange={(e) => setField('footerCopyright', e.target.value)}
            placeholder="Azefine Worker. All rights reserved."
          />
        </AdminField>
      </Card>

      {/* 5. SEO Meta */}
      <Card hoverEffect={false} className="p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Search size={18} className="text-brand" />
          <h4 className="font-bold text-slate-900 dark:text-white">Meta SEO Global</h4>
        </div>
        <AdminField label="Meta Title" hint="Muncul di tab browser & hasil pencarian">
          <AdminInput
            value={form.metaTitle || ''}
            onChange={(e) => setField('metaTitle', e.target.value)}
            placeholder="Azefine Worker - Solusi Bisnis & Teknologi"
          />
        </AdminField>
        <AdminField label="Meta Description" hint="Idealnya 120–160 karakter">
          <AdminTextarea
            rows={3}
            value={form.metaDescription || ''}
            onChange={(e) => setField('metaDescription', e.target.value)}
            placeholder="Penyedia jasa dan produk fisik di bidang teknologi..."
          />
        </AdminField>
      </Card>

      <div className="flex justify-end pb-4">
        <Button type="submit" className="!px-8">
          <Save size={16} className="mr-2" /> Simpan Semua Pengaturan
        </Button>
      </div>
    </form>
  );
};
