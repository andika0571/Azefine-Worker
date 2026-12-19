import React, { useState, useEffect } from 'react';
import { useAppData } from '../context/DataContext';
import {
  Settings,
  Layout,
  MessageSquare,
  ShoppingBag,
  Briefcase,
  FileText,
  Package,
  Home,
  LogOut,
  Menu,
  X,
  Users,
  Sun,
  Moon,
  CheckCircle,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SettingsTab } from '../src/components/admin/SettingsTab';
import { ServicesTab } from '../src/components/admin/ServicesTab';
import { ProductsTab } from '../src/components/admin/ProductsTab';
import { BlogTab } from '../src/components/admin/BlogTab';
import { OrdersTab } from '../src/components/admin/OrdersTab';
import { InquiriesTab } from '../src/components/admin/InquiriesTab';
import { UsersTab } from '../src/components/admin/UsersTab';

type Tab = 'dashboard' | 'orders' | 'products' | 'services' | 'blog' | 'inquiries' | 'users' | 'settings';

const TAB_LABELS: Record<Tab, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Ringkasan operasional dan konten website saat ini.' },
  orders: { title: 'Orders', subtitle: 'Kelola pesanan pelanggan, ubah status, dan catatan internal.' },
  inquiries: { title: 'Inquiries', subtitle: 'Kelola pesan masuk dan permintaan konsultasi dari formulir publik.' },
  products: { title: 'Products', subtitle: 'Kelola katalog toko, status Draft/Published, dan produk unggulan.' },
  services: { title: 'Services', subtitle: 'Kelola layanan bisnis, urutan tampil, ikon, dan status aktif.' },
  blog: { title: 'Blog Post', subtitle: 'Kelola artikel dengan editor Markdown, preview, dan status publikasi.' },
  users: { title: 'Users & Roles', subtitle: 'Kelola akun pengguna, role akses, dan status aktif.' },
  settings: { title: 'Settings', subtitle: 'Pengaturan identitas brand, hero, kontak, footer, dan SEO global.' },
};

const Admin: React.FC = () => {
  const {
    services,
    products,
    posts,
    orders,
    contactMessages,
    allUsers,
    user,
    logout,
    theme,
    toggleTheme,
    notifications,
    removeNotification,
    showNotification,
  } = useAppData();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('settings');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      showNotification('Akses ditolak. Area khusus admin.', 'error');
      navigate('/login');
    }
  }, [user, navigate, showNotification]);

  if (!user || user.role !== 'admin') return null;

  const NavItem: React.FC<{ id: Tab; label: string; icon: React.ReactNode }> = ({ id, label, icon }) => (
    <button
      type="button"
      onClick={() => {
        setActiveTab(id);
        setIsMobileMenuOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm ${
        activeTab === id
          ? 'bg-brand text-white shadow-lg shadow-brand/20'
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
      } ${!isSidebarOpen ? 'md:justify-center md:px-2' : ''}`}
      title={!isSidebarOpen ? label : undefined}
    >
      {icon}
      <span className={!isSidebarOpen ? 'md:hidden' : ''}>{label}</span>
    </button>
  );

  const sidebarContent = (
    <>
      <div className="p-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
        <div className={`flex items-center gap-2.5 ${!isSidebarOpen ? 'md:justify-center md:w-full' : ''}`}>
          <span className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white font-bold shrink-0">
            A
          </span>
          <span className={`font-extrabold text-lg text-slate-900 dark:text-white whitespace-nowrap ${!isSidebarOpen ? 'md:hidden' : ''}`}>
            Back Office
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsSidebarOpen((prev) => !prev)}
          className="text-slate-400 hover:text-slate-700 dark:hover:text-white hidden md:block"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(false)}
          className="text-slate-400 hover:text-slate-700 dark:hover:text-white md:hidden"
          aria-label="Tutup menu"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <NavItem id="dashboard" label="Dashboard" icon={<Layout size={18} />} />
        <NavItem id="orders" label="Orders" icon={<ShoppingBag size={18} />} />
        <NavItem id="inquiries" label="Inquiries" icon={<MessageSquare size={18} />} />
        <NavItem id="products" label="Products" icon={<Package size={18} />} />
        <NavItem id="services" label="Services" icon={<Briefcase size={18} />} />
        <NavItem id="blog" label="Blog Post" icon={<FileText size={18} />} />
        <NavItem id="users" label="Users & Roles" icon={<Users size={18} />} />
        <NavItem id="settings" label="Settings" icon={<Settings size={18} />} />
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
        <button
          type="button"
          onClick={() => navigate('/')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 ${
            !isSidebarOpen ? 'md:justify-center md:px-2' : ''
          }`}
        >
          <Home size={18} />
          <span className={!isSidebarOpen ? 'md:hidden' : ''}>Visit Site</span>
        </button>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 ${
            !isSidebarOpen ? 'md:justify-center md:px-2' : ''
          }`}
        >
          <LogOut size={18} />
          <span className={!isSidebarOpen ? 'md:hidden' : ''}>Logout</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-300 relative">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex sticky top-0 h-screen bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex-col shrink-0 ${
          isSidebarOpen ? 'w-64' : 'w-20'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <aside className="relative z-10 w-64 h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="md:hidden p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                aria-label="Buka menu navigasi"
              >
                <Menu size={20} />
              </button>
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {TAB_LABELS[activeTab].title}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  {TAB_LABELS[activeTab].subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Ganti tema"
                className="p-2.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-accent transition-colors"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 p-1.5 pr-4 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-8 h-8 bg-brand text-white rounded-full flex items-center justify-center font-bold text-xs">
                  {user.name.charAt(0)}
                </div>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300 hidden sm:inline">
                  {user.name}
                </span>
              </div>
            </div>
          </header>

          {/* Active Tab Content */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Revenue</p>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
                    orders.filter((o) => o.status !== 'cancelled').reduce((a, b) => a + b.amount, 0)
                  )}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Total Pesanan</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{orders.length}</p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Pesan Baru</p>
                <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
                  {contactMessages.filter((m) => m.status === 'new').length}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Pengguna Terdaftar</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{allUsers.length}</p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Layanan Aktif</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {services.filter((s) => s.isActive !== false).length}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Produk Published</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {products.filter((p) => p.status === 'published').length}
                </p>
              </div>
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-bold uppercase text-slate-400 mb-1">Artikel Published</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {posts.filter((p) => (p.status || 'published') === 'published').length}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'inquiries' && <InquiriesTab />}
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'settings' && <SettingsTab />}
          {activeTab === 'services' && <ServicesTab />}
          {activeTab === 'products' && <ProductsTab />}
          {activeTab === 'blog' && <BlogTab />}
        </div>
      </main>

      {/* Admin Toast Container (since /admin renders outside public Layout) */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-3 pointer-events-none">
        {notifications.map((note) => (
          <div
            key={note.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border max-w-sm backdrop-blur-md ${
              note.type === 'success'
                ? 'bg-white/95 dark:bg-slate-800/95 border-green-500 text-slate-800 dark:text-white'
                : note.type === 'error'
                ? 'bg-white/95 dark:bg-slate-800/95 border-red-500 text-slate-800 dark:text-white'
                : 'bg-white/95 dark:bg-slate-800/95 border-brand text-slate-800 dark:text-white'
            }`}
          >
            <span
              className={
                note.type === 'success'
                  ? 'text-green-500'
                  : note.type === 'error'
                  ? 'text-red-500'
                  : 'text-brand'
              }
            >
              {note.type === 'success' && <CheckCircle size={18} />}
              {note.type === 'error' && <AlertCircle size={18} />}
              {note.type === 'info' && <Info size={18} />}
            </span>
            <span className="text-sm font-medium">{note.message}</span>
            <button
              type="button"
              onClick={() => removeNotification(note.id)}
              className="ml-auto text-slate-400 hover:text-slate-700 dark:hover:text-white"
              aria-label="Tutup notifikasi"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Admin;
