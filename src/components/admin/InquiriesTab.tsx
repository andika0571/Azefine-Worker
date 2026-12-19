import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  MessageSquare,
  Mail,
  Phone,
  Clock,
  Save,
} from 'lucide-react';
import { useAppData } from '../../../context/DataContext';
import { ContactMessage } from '../../../types';
import { Button, Card } from '../../../components/UI';
import {
  AdminField,
  AdminInput,
  AdminModal,
  AdminSelect,
  ConfirmDialog,
  StatusBadge,
} from './AdminPrimitives';

const INQUIRY_STATUS_META: Record<
  ContactMessage['status'],
  { label: string; variant: 'warning' | 'info' | 'active' | 'neutral' }
> = {
  new: { label: 'Baru', variant: 'warning' },
  read: { label: 'Dibaca', variant: 'info' },
  replied: { label: 'Dibalas', variant: 'active' },
  archived: { label: 'Arsip', variant: 'neutral' },
};

const toSafePhoneDigits = (phone?: string) => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
};

const formatDate = (raw: string) => {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const InquiriesTab: React.FC = () => {
  const { contactMessages, updateContactMessageStatus, deleteContactMessage } = useAppData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ContactMessage['status']>('all');
  const [selectedMsg, setSelectedMsg] = useState<ContactMessage | null>(null);
  const [draftStatus, setDraftStatus] = useState<ContactMessage['status']>('read');
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const counts = useMemo(() => {
    const base = { new: 0, read: 0, replied: 0, archived: 0 };
    contactMessages.forEach((m) => {
      if (m.status in base) base[m.status] += 1;
    });
    return base;
  }, [contactMessages]);

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contactMessages.filter((m) => {
      const matchStatus = statusFilter === 'all' || m.status === statusFilter;
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [contactMessages, search, statusFilter]);

  const openDetail = (msg: ContactMessage) => {
    setSelectedMsg(msg);
    setDraftStatus(msg.status === 'new' ? 'read' : msg.status);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMsg) return;
    if (selectedMsg.status !== draftStatus) {
      updateContactMessageStatus(selectedMsg.id, draftStatus);
    }
    setSelectedMsg(null);
  };

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Baru', value: counts.new, color: 'text-amber-600 dark:text-amber-400' },
          { label: 'Dibaca', value: counts.read, color: 'text-blue-600 dark:text-blue-400' },
          { label: 'Dibalas', value: counts.replied, color: 'text-green-600 dark:text-green-400' },
          { label: 'Arsip', value: counts.archived, color: 'text-slate-600 dark:text-slate-400' },
        ].map((stat) => (
          <Card key={stat.label} hoverEffect={false} className="p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {stat.label}
            </p>
            <p className={`text-2xl font-extrabold mt-1 ${stat.color}`}>{stat.value}</p>
          </Card>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <AdminInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pengirim, email, subjek, atau isi pesan..."
            className="pl-10"
          />
        </div>
        <AdminSelect
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ContactMessage['status'])}
          className="sm:w-44"
        >
          <option value="all">Semua Status</option>
          <option value="new">Baru</option>
          <option value="read">Dibaca</option>
          <option value="replied">Dibalas</option>
          <option value="archived">Arsip</option>
        </AdminSelect>
      </div>

      {/* List / Table */}
      <Card hoverEffect={false} className="overflow-hidden">
        {filteredMessages.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <MessageSquare size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Belum ada pesan masuk yang cocok.
            </p>
            <p className="text-xs text-slate-400">
              Pesan konsultasi dari formulir halaman Kontak akan tampil di sini.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Pengirim</th>
                    <th className="px-5 py-3.5">Subjek & Pesan</th>
                    <th className="px-5 py-3.5">Waktu</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredMessages.map((msg) => {
                    const meta = INQUIRY_STATUS_META[msg.status] || INQUIRY_STATUS_META.new;
                    return (
                      <tr
                        key={msg.id}
                        className={`hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors ${
                          msg.status === 'new' ? 'bg-amber-50/30 dark:bg-amber-900/5' : ''
                        }`}
                      >
                        <td className="px-5 py-4 align-top">
                          <div className="font-bold text-slate-900 dark:text-white">{msg.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{msg.email}</div>
                          {msg.phone && <div className="text-xs text-slate-400">{msg.phone}</div>}
                        </td>
                        <td className="px-5 py-4 align-top max-w-sm">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {msg.subject || '(Tanpa Subjek)'}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                            {msg.message}
                          </p>
                        </td>
                        <td className="px-5 py-4 align-top text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {formatDate(msg.created_at)}
                        </td>
                        <td className="px-5 py-4 align-top">
                          <StatusBadge variant={meta.variant} label={meta.label} />
                        </td>
                        <td className="px-5 py-4 align-top">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDetail(msg)}
                              className="p-2 rounded-lg text-slate-500 hover:text-brand hover:bg-brand/10 transition-colors"
                              title="Baca & ubah status"
                              aria-label={`Baca pesan dari ${msg.name}`}
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(msg)}
                              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Hapus pesan"
                              aria-label={`Hapus pesan dari ${msg.name}`}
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

            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800">
              {filteredMessages.map((msg) => {
                const meta = INQUIRY_STATUS_META[msg.status] || INQUIRY_STATUS_META.new;
                return (
                  <div key={msg.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-slate-900 dark:text-white">{msg.name}</p>
                        <p className="text-[11px] text-slate-400">{formatDate(msg.created_at)}</p>
                      </div>
                      <StatusBadge variant={meta.variant} label={meta.label} />
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {msg.subject || '(Tanpa Subjek)'}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {msg.message}
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <Button
                        variant="outline"
                        onClick={() => openDetail(msg)}
                        className="!py-1.5 !px-3.5 text-xs"
                      >
                        <Eye size={14} className="mr-1" /> Buka
                      </Button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(msg)}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                        aria-label={`Hapus pesan dari ${msg.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Card>

      {/* Inquiry Detail Modal */}
      <AdminModal
        isOpen={Boolean(selectedMsg)}
        onClose={() => setSelectedMsg(null)}
        title={selectedMsg?.subject || 'Detail Pesan Masuk'}
        subtitle={selectedMsg ? `Dari ${selectedMsg.name}` : undefined}
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedMsg(null)}
              className="!py-2 !px-5 text-xs"
            >
              Tutup
            </Button>
            <Button
              type="submit"
              form="inquiry-detail-form"
              className="!py-2 !px-5 text-xs"
            >
              <Save size={15} className="mr-1.5" /> Simpan Status
            </Button>
          </>
        }
      >
        {selectedMsg && (
          <form id="inquiry-detail-form" onSubmit={handleSave} className="space-y-5">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pengirim
                </p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{selectedMsg.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <Clock size={12} /> {formatDate(selectedMsg.created_at)}
                </p>
              </div>
              <div className="space-y-1.5">
                <a
                  href={`mailto:${selectedMsg.email}?subject=${encodeURIComponent(`Re: ${selectedMsg.subject || 'Konsultasi'}`)}`}
                  className="flex items-center gap-2 text-xs font-medium text-brand dark:text-brand-light hover:underline"
                >
                  <Mail size={13} /> {selectedMsg.email}
                </a>
                {selectedMsg.phone && (
                  <a
                    href={`https://wa.me/${toSafePhoneDigits(selectedMsg.phone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs font-medium text-green-600 dark:text-green-400 hover:underline"
                  >
                    <Phone size={13} /> {selectedMsg.phone} (Balas via WhatsApp)
                  </a>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Isi Pesan
              </p>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950/40 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {selectedMsg.message}
              </div>
            </div>

            <div className="max-w-xs pt-2 border-t border-slate-200 dark:border-slate-800">
              <AdminField label="Status Pesan">
                <AdminSelect
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as ContactMessage['status'])}
                >
                  <option value="new">Baru</option>
                  <option value="read">Dibaca</option>
                  <option value="replied">Dibalas</option>
                  <option value="archived">Arsip</option>
                </AdminSelect>
              </AdminField>
            </div>
          </form>
        )}
      </AdminModal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Hapus Pesan Masuk"
        message={
          deleteTarget
            ? `Pesan dari "${deleteTarget.name}" (${deleteTarget.subject || 'Tanpa Subjek'}) akan dihapus permanen. Lanjutkan?`
            : ''
        }
        confirmLabel="Hapus Pesan"
        onConfirm={() => {
          if (deleteTarget) deleteContactMessage(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
