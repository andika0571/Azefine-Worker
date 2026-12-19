import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Shield,
  Users as UsersIcon,
  Save,
  Lock,
} from 'lucide-react';
import { useAppData } from '../../../context/DataContext';
import { User } from '../../../types';
import { Button, Card } from '../../../components/UI';
import {
  AdminField,
  AdminInput,
  AdminModal,
  AdminSelect,
  ConfirmDialog,
  StatusBadge,
} from './AdminPrimitives';

const ROLE_LABELS: Record<User['role'], { label: string; variant: 'featured' | 'info' | 'neutral' }> = {
  admin: { label: 'Admin', variant: 'featured' },
  writer: { label: 'Writer', variant: 'info' },
  contributor: { label: 'Contributor', variant: 'info' },
  user: { label: 'User', variant: 'neutral' },
};

interface UserFormState {
  id?: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: User['role'];
  isActive: boolean;
}

const EMPTY_FORM: UserFormState = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: 'user',
  isActive: true,
};

export const UsersTab: React.FC = () => {
  const { user: currentUser, allUsers, addUser, updateUser, deleteUser, showNotification } =
    useAppData();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | User['role']>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSelf, setEditingSelf] = useState(false);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUsers.filter((u) => {
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      const matchQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q);
      return matchRole && matchQuery;
    });
  }, [allUsers, search, roleFilter]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditingSelf(false);
    setModalOpen(true);
  };

  const openEdit = (target: User) => {
    setForm({
      id: target.id,
      name: target.name,
      email: target.email,
      phone: target.phone || '',
      password: '',
      role: target.role,
      isActive: target.isActive !== false,
    });
    setEditingSelf(Boolean(currentUser && currentUser.id === target.id));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name) {
      showNotification('Nama lengkap wajib diisi.', 'error');
      return;
    }
    if (!emailRegex.test(email)) {
      showNotification('Format email tidak valid.', 'error');
      return;
    }

    if (!form.id) {
      if (form.password.length < 6) {
        showNotification('Password untuk pengguna baru minimal 6 karakter.', 'error');
        return;
      }
      const ok = addUser({
        name,
        email,
        phone: form.phone.trim() || undefined,
        password: form.password,
        role: form.role,
        isActive: form.isActive,
      });
      if (ok) setModalOpen(false);
    } else {
      if (form.password && form.password.length < 6) {
        showNotification('Password baru minimal 6 karakter.', 'error');
        return;
      }
      if (editingSelf && form.role !== 'admin') {
        showNotification('Anda tidak dapat menurunkan role akun sendiri.', 'error');
        return;
      }
      if (editingSelf && !form.isActive) {
        showNotification('Anda tidak dapat menonaktifkan akun sendiri.', 'error');
        return;
      }
      const ok = updateUser({
        id: form.id,
        name,
        email,
        phone: form.phone.trim() || undefined,
        password: form.password || undefined,
        role: form.role,
        isActive: form.isActive,
      });
      if (ok) setModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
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
              placeholder="Cari nama, email, atau nomor telepon..."
              className="pl-10"
            />
          </div>
          <AdminSelect
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | User['role'])}
            className="sm:w-44"
          >
            <option value="all">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="writer">Writer</option>
            <option value="contributor">Contributor</option>
          </AdminSelect>
        </div>
        <Button onClick={openCreate} className="!py-2.5 !px-5 text-xs shrink-0">
          <Plus size={16} className="mr-1.5" /> Tambah Pengguna
        </Button>
      </div>

      {/* Table / List */}
      <Card hoverEffect={false} className="overflow-hidden">
        {filteredUsers.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <UsersIcon size={32} className="mx-auto text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Tidak ada pengguna yang cocok.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-5 py-3.5">Pengguna</th>
                    <th className="px-5 py-3.5">Kontak</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredUsers.map((item) => {
                    const isSelf = Boolean(currentUser && currentUser.id === item.id);
                    const roleMeta = ROLE_LABELS[item.role] || ROLE_LABELS.user;
                    const active = item.isActive !== false;
                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-brand/15 text-brand dark:text-brand-light font-bold flex items-center justify-center shrink-0">
                              {item.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                {item.name}
                                {isSelf && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                    Anda
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-400">{item.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
                          {item.phone || '-'}
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge variant={roleMeta.variant} label={roleMeta.label} />
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            variant={active ? 'active' : 'inactive'}
                            label={active ? 'Aktif' : 'Nonaktif'}
                          />
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(item)}
                              className="p-2 rounded-lg text-slate-500 hover:text-brand hover:bg-brand/10 transition-colors"
                              title="Edit pengguna"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => setDeleteTarget(item)}
                              className={`p-2 rounded-lg transition-colors ${
                                isSelf
                                  ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                                  : 'text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                              }`}
                              title={
                                isSelf
                                  ? 'Tidak dapat menghapus akun yang sedang login'
                                  : 'Hapus pengguna'
                              }
                              aria-label={`Hapus ${item.name}`}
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
              {filteredUsers.map((item) => {
                const isSelf = Boolean(currentUser && currentUser.id === item.id);
                const roleMeta = ROLE_LABELS[item.role] || ROLE_LABELS.user;
                const active = item.isActive !== false;
                return (
                  <div key={item.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-brand/15 text-brand dark:text-brand-light font-bold flex items-center justify-center shrink-0">
                          {item.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {item.name} {isSelf ? '(Anda)' : ''}
                          </p>
                          <p className="text-xs text-slate-400 truncate">{item.email}</p>
                        </div>
                      </div>
                      <StatusBadge
                        variant={active ? 'active' : 'inactive'}
                        label={active ? 'Aktif' : 'Nonaktif'}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <StatusBadge variant={roleMeta.variant} label={roleMeta.label} />
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          onClick={() => openEdit(item)}
                          className="!py-1.5 !px-3.5 text-xs"
                        >
                          <Edit size={14} className="mr-1" /> Edit
                        </Button>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => setDeleteTarget(item)}
                          className={`p-2 rounded-lg ${
                            isSelf
                              ? 'text-slate-300 dark:text-slate-600 cursor-not-allowed'
                              : 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                          }`}
                          aria-label={`Hapus ${item.name}`}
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

      {/* Add / Edit Modal */}
      <AdminModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
        subtitle={
          form.id
            ? 'Perbarui data profil, role, atau status aktif akun.'
            : 'Buat akun baru untuk akses dashboard atau admin.'
        }
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
              className="!py-2 !px-5 text-xs"
            >
              Batal
            </Button>
            <Button type="submit" form="user-form" className="!py-2 !px-5 text-xs">
              <Save size={15} className="mr-1.5" /> {form.id ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </Button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSubmit} className="space-y-4">
          {editingSelf && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-brand/10 text-brand dark:text-brand-light text-xs font-medium">
              <Shield size={16} className="shrink-0 mt-0.5" />
              <span>
                Ini adalah akun Anda sendiri. Demi keamanan, role Admin dan status aktif tidak dapat diturunkan/dinonaktifkan dari sini.
              </span>
            </div>
          )}

          <AdminField label="Nama Lengkap" required>
            <AdminInput
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Contoh: Rina Wijaya"
              required
            />
          </AdminField>

          <AdminField label="Email" required>
            <AdminInput
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="nama@perusahaan.com"
              required
            />
          </AdminField>

          <AdminField label="No. Telepon / WhatsApp">
            <AdminInput
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="0812xxxxxxxx"
            />
          </AdminField>

          <AdminField
            label={form.id ? 'Password Baru (Opsional)' : 'Password'}
            required={!form.id}
            hint={
              form.id
                ? 'Kosongkan jika tidak ingin mengubah password.'
                : 'Minimal 6 karakter.'
            }
          >
            <div className="relative">
              <Lock
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <AdminInput
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                placeholder={form.id ? 'Biarkan kosong bila tetap' : 'Minimal 6 karakter'}
                className="pl-9"
                autoComplete="new-password"
              />
            </div>
          </AdminField>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <AdminField
              label="Role"
              hint={editingSelf ? 'Role sendiri terkunci.' : undefined}
            >
              <AdminSelect
                value={form.role}
                disabled={editingSelf}
                onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as User['role'] }))}
              >
                <option value="admin">Admin</option>
                <option value="user">User</option>
                <option value="writer">Writer</option>
                <option value="contributor">Contributor</option>
              </AdminSelect>
            </AdminField>

            <AdminField
              label="Status Akun"
              hint={editingSelf ? 'Status sendiri terkunci.' : undefined}
            >
              <AdminSelect
                value={form.isActive ? 'active' : 'inactive'}
                disabled={editingSelf}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isActive: e.target.value === 'active' }))
                }
              >
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </AdminSelect>
            </AdminField>
          </div>
        </form>
      </AdminModal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Hapus Pengguna"
        message={
          deleteTarget
            ? `Akun "${deleteTarget.name}" (${deleteTarget.email}) akan dihapus permanen. Lanjutkan?`
            : ''
        }
        confirmLabel="Hapus Pengguna"
        onConfirm={() => {
          if (deleteTarget) deleteUser(deleteTarget.id);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
