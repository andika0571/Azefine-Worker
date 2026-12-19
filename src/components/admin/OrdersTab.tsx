import React, { useMemo, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  ShoppingBag,
  Mail,
  Phone,
  Calendar,
  Package,
  Briefcase,
  Save,
} from 'lucide-react';
import { useAppData } from '../../../context/DataContext';
import { UserOrder } from '../../../types';
import { Button, Card } from '../../../components/UI';
import {
  AdminField,
  AdminInput,
  AdminModal,
  AdminSelect,
  AdminTextarea,
  ConfirmDialog,
  StatusBadge,
} from './AdminPrimitives';

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);

const ORDER_STATUS_META: Record<
  UserOrder['status'],
  { label: string; variant: 'warning' | 'info' | 'active' | 'danger' | 'neutral' }
> = {
  pending: { label: 'Pending', variant: 'warning' },
  paid: { label: 'Dibayar', variant: 'info' },
  processing: { label: 'Diproses', variant: 'info' },
  completed: { label: 'Selesai', variant: 'active' },
  cancelled: { label: 'Dibatalkan', variant: 'danger' },
};

const toSafePhoneDigits = (phone?: string) => {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
};

export const OrdersTab: React.FC = () => {
  const { orders, updateOrder, deleteOrder } = useAppData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | UserOrder['status']>('all');
  const [selectedOrder, setSelectedOrder] = useState<UserOrder | null>(null);
  const [draftStatus, setDraftStatus] = useState<UserOrder['status']>('pending');
  const [draftNotes, setDraftNotes] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<UserOrder | null>(null);

  const counts = useMemo(() => {
    const base = { total: orders.length, pending: 0, processing: 0, completed: 0, cancelled: 0 };
    orders.forEach((o) => {
      if (o.status === 'pending') base.pending += 1;
      else if (o.status === 'processing' || o.status === 'paid') base.processing += 1;
      else if (o.status === 'completed') base.completed += 1;
      else if (o.status === 'cancelled') base.cancelled += 1;
    });
    return base;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.item.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, search, statusFilter]);

  const openDetail = (order: UserOrder) => {
    setSelectedOrder(order);
    setDraftStatus(order.status);
    setDraftNotes(order.adminNotes || '');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    updateOrder(selectedOrder.id, {
      status: draftStatus,
      adminNotes: draftNotes.trim(),
    });
    setSelectedOrder(null);
  };

  return (
    <div className="space-y-6">
      {/* Mini Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Total', value: counts.total, color: 'text-slate-900 dark:text-white' },
          { label: 'Pending', value: counts.pending, color: 'text-amber-600 dark:text-amber-400' },
          { label: 'Diproses', value: counts.processing, color: 'text-blue-600 dark:text-blue-400' },
          { label: 'Selesai', value: counts.completed, color: 'text-green-600 dark:text-green-400' },
          { label: 'Dibatalkan', value: counts.cancelled, color: 'text-red-600 dark:text-red-400' },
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
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <AdminInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari ID pesanan, pelanggan, email, atau item..."
              className="pl-10"
            />
          </div>
          <AdminSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | UserOrder['status'])}
            className="sm:w-48"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Dibayar</option>
            <option value="processing">Diproses</option>
            <option value="completed">Selesai</option>
            <option value="cancelled">Dibatalkan</option>
          </AdminSelect>
        </div>
      </div>

      {/* List / Table */}
      <Card hoverEffect={false} className="overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <ShoppingBag size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Belum ada pesanan yang cocok.
            </p>
            <p className="text-xs text-slate-400">
              Pesanan dari halaman toko atau layanan akan tampil otomatis di sini.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Pesanan</th>
                    <th className="px-5 py-3.5">Pelanggan</th>
                    <th className="px-5 py-3.5">Item</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-5 py-4 align-top">
                          <div className="font-bold text-slate-900 dark:text-white">{order.id}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{order.date}</div>
                        </td>
                        <td className="px-5 py-4 align-top">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {order.customerName}
                          </div>
                          <div className="text-xs text-slate-400">{order.customerEmail}</div>
                        </td>
                        <td className="px-5 py-4 align-top">
                          <div className="text-slate-800 dark:text-slate-200 font-medium line-clamp-2 max-w-xs">
                            {order.item}
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                            {order.type === 'product' ? <Package size={12} /> : <Briefcase size={12} />}
                            {order.type === 'product' ? 'Produk' : 'Layanan'}
                          </span>
                        </td>
                        <td className="px-5 py-4 align-top font-bold text-slate-900 dark:text-brand-light whitespace-nowrap">
                          {formatRupiah(order.amount)}
                        </td>
                        <td className="px-5 py-4 align-top">
                          <StatusBadge variant={meta.variant} label={meta.label} />
                          {order.adminNotes && (
                            <p className="text-[11px] text-slate-400 mt-1 line-clamp-1 max-w-[160px]">
                              Catatan: {order.adminNotes}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-4 align-top">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openDetail(order)}
                              className="p-2 rounded-lg text-slate-500 hover:text-brand hover:bg-brand/10 transition-colors"
                              title="Lihat & kelola pesanan"
                              aria-label={`Lihat pesanan ${order.id}`}
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(order)}
                              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Hapus pesanan"
                              aria-label={`Hapus pesanan ${order.id}`}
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
              {filteredOrders.map((order) => {
                const meta = ORDER_STATUS_META[order.status] || ORDER_STATUS_META.pending;
                return (
                  <div key={order.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{order.id}</p>
                        <p className="text-xs text-slate-400">{order.date}</p>
                      </div>
                      <StatusBadge variant={meta.variant} label={meta.label} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {order.item}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {order.customerName} &bull; {order.customerEmail}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-bold text-brand dark:text-brand-light text-sm">
                        {formatRupiah(order.amount)}
                      </span>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          onClick={() => openDetail(order)}
                          className="!py-1.5 !px-3.5 text-xs"
                        >
                          <Eye size={14} className="mr-1" /> Detail
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(order)}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                          aria-label={`Hapus pesanan ${order.id}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Card>

      {/* Order Detail Modal */}
      <AdminModal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Detail Pesanan ${selectedOrder.id}` : 'Detail Pesanan'}
        subtitle={selectedOrder ? `Tanggal: ${selectedOrder.date}` : undefined}
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedOrder(null)}
              className="!py-2 !px-5 text-xs"
            >
              Tutup
            </Button>
            <Button
              type="submit"
              form="order-detail-form"
              className="!py-2 !px-5 text-xs"
            >
              <Save size={15} className="mr-1.5" /> Simpan Perubahan
            </Button>
          </>
        }
      >
        {selectedOrder && (
          <form id="order-detail-form" onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Informasi Pelanggan
                </p>
                <p className="font-bold text-slate-900 dark:text-white">
                  {selectedOrder.customerName}
                </p>
                <a
                  href={`mailto:${selectedOrder.customerEmail}`}
                  className="flex items-center gap-2 text-xs text-brand dark:text-brand-light hover:underline"
                >
                  <Mail size={13} /> {selectedOrder.customerEmail}
                </a>
                {selectedOrder.customerPhone && (
                  <a
                    href={`https://wa.me/${toSafePhoneDigits(selectedOrder.customerPhone)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400 hover:underline"
                  >
                    <Phone size={13} /> {selectedOrder.customerPhone}
                  </a>
                )}
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Ringkasan Order
                </p>
                <p className="font-bold text-slate-900 dark:text-white">{selectedOrder.item}</p>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  {selectedOrder.type === 'product' ? <Package size={13} /> : <Briefcase size={13} />}
                  <span className="capitalize">{selectedOrder.type === 'product' ? 'Produk' : 'Layanan'}</span>
                  <span>&bull;</span>
                  <Calendar size={13} />
                  <span>{selectedOrder.date}</span>
                </div>
                <p className="text-lg font-extrabold text-brand dark:text-brand-light pt-1">
                  {formatRupiah(selectedOrder.amount)}
                </p>
              </div>
            </div>

            {selectedOrder.notes && (
              <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-900/15 border border-amber-200 dark:border-amber-800/50">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1">
                  Catatan Pelanggan
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                  {selectedOrder.notes}
                </p>
              </div>
            )}

            {selectedOrder.paymentProof && (
              <div className="space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Bukti Pembayaran
                </p>
                <img
                  src={selectedOrder.paymentProof}
                  alt={`Bukti pembayaran ${selectedOrder.id}`}
                  className="max-h-60 rounded-xl border border-slate-200 dark:border-slate-700 object-contain bg-slate-100 dark:bg-slate-800"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-slate-800">
              <AdminField label="Status Pesanan" required>
                <AdminSelect
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as UserOrder['status'])}
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Dibayar</option>
                  <option value="processing">Diproses</option>
                  <option value="completed">Selesai</option>
                  <option value="cancelled">Dibatalkan</option>
                </AdminSelect>
              </AdminField>
            </div>

            <AdminField
              label="Catatan Admin (Internal)"
              hint="Catatan internal operasional, tidak ditampilkan ke pelanggan."
            >
              <AdminTextarea
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="Contoh: Pembayaran terverifikasi via BCA, jadwal pengiriman besok pagi..."
              />
            </AdminField>
          </form>
        )}
      </AdminModal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Hapus Pesanan"
        message={
          deleteTarget
            ? `Pesanan "${deleteTarget.id}" atas nama ${deleteTarget.customerName} akan dihapus permanen dari daftar. Lanjutkan?`
            : ''
        }
        confirmLabel="Hapus Pesanan"
        onConfirm={() => {
          if (deleteTarget) deleteOrder(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
