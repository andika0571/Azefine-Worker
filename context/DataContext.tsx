import React, { createContext, useState, ReactNode, useContext, useEffect, useCallback } from 'react';
import { Service, Product, BlogPost, SiteContent, SmtpConfig, UserOrder, Notification, User, ContactMessage, PaymentGatewayConfig, HomepageSectionVisibility } from '../types';
import { storageService, StorageResult } from '../src/services/storage';

// --- MOCK DATA INITIALIZATION ---
// This data will be loaded if LocalStorage is empty.

const MOCK_CONTENT: SiteContent = {
  brandName: "Azefine",
  brandTagline: "Worker",
  heroBadge: "Solusi Teknologi Terintegrasi",
  heroTitle: "Mitra Strategis untuk Solusi Bisnis & Teknologi",
  heroSubtitle: "Azefine Worker menghadirkan layanan fleksibel lintas bidang. Fokus kami adalah eksekusi teknis yang presisi untuk pertumbuhan bisnis Anda.",
  heroPrimaryCta: "Konsultasi Kebutuhan",
  heroSecondaryCta: "Eksplorasi Layanan",
  heroStatGrowthLabel: "Growth",
  heroStatGrowthValue: "+125%",
  heroStatStatusLabel: "Status",
  heroStatStatusValue: "System Optimized",
  footerText: "Partner IT dan operasional terpercaya. Solusi teknologi modern untuk bisnis yang ingin berkembang cepat dan efisien.",
  footerCopyright: "Azefine Worker. All rights reserved.",
  metaTitle: "Azefine Worker - Solusi Bisnis & Teknologi",
  metaDescription: "Penyedia jasa dan produk fisik di bidang teknologi, sistem, dan operasional.",
  problemsList: "Sistem operasional berantakan dan manual\nKesulitan maintenance perangkat IT kantor\nTidak punya tim teknis dedicated\nBiaya vendor konvensional terlalu mahal", 
  solutionsList: "Automasi alur kerja bisnis\nManaged IT Services & Maintenance\nTim on-demand sesuai kebutuhan project\nHarga modular, bayar apa yang dipakai",
  capabilitiesList: "Web & App Development\nCCTV & Networking Installation\nProcurement Hardware\nDigital Marketing Strategy\nOperational Dashboard",
  processSteps: "Konsultasi:Diskusi mendalam mengenai pain point bisnis Anda.\nPerancangan:Kami menyusun roadmap solusi teknis & budget.\nEksekusi:Implementasi sistem dengan update berkala.\nMaintenance:Dukungan purna jual untuk memastikan kelancaran.",
  whyUsPoints: "Fleksibilitas:Skema kerja yang menyesuaikan dinamika bisnis.\nTransparansi:Laporan progress dan biaya yang terbuka.\nExpertise:Tim dengan pengalaman lintas industri.",
  finalCtaTitle: "Siap Mengoptimalkan Bisnis Anda?", 
  finalCtaSubtitle: "Jadwalkan sesi konsultasi gratis 30 menit bersama tim ahli kami.",
  aboutText: "Azefine Worker bermula dari keresahan akan kakunya layanan agensi konvensional. Kami hadir sebagai 'Worker Collective' yang siap terjun langsung membereskan masalah teknis di lapangan maupun di sistem cloud Anda.",
  vision: "Menjadi enabler teknologi nomor satu untuk UMKM dan Perusahaan berkembang di Indonesia.",
  mission: "Menyediakan akses teknologi enterprise dengan harga terjangkau\nMembangun ekosistem kerja yang kolaboratif\nMemberikan solusi yang berorientasi pada hasil nyata (revenue/efficiency)",
  coreValuesList: "Integritas:Jujur dalam spesifikasi dan harga.\nAgility:Cepat beradaptasi dengan perubahan.\nExcellence:Memberikan hasil di atas ekspektasi.",
  positioningStatement: "Your On-Demand Technical Partner",
  contactInfo: { 
    email: 'hello@azefine.com', 
    phone: '+62 812-3456-7890', 
    address: 'South Quarter, Tower A, Jl. R.A. Kartini Kav 8, Cilandak, Jakarta Selatan', 
    hours: 'Senin - Jumat, 09:00 - 17:00' 
  },
  sectionVisibility: { hero: true, problemSolution: true, capabilities: true, process: true, services: true, products: true, whyUs: true, blog: true, cta: true },
  sectionOrder: ['hero', 'problemSolution', 'capabilities', 'process', 'services', 'products', 'whyUs', 'blog', 'cta'],
  sectionStyles: {
    hero: { variant: 'default', align: 'left', padding: 'normal' },
    cta: { variant: 'brand', align: 'center', padding: 'loose' }
  }
};

const MOCK_SERVICES: Service[] = [
  {
    id: 's1', title: 'Pembuatan Website Bisnis', slug: 'pembuatan-website-bisnis', category: 'Development',
    description: 'Website profesional untuk company profile atau landing page.',
    fullDescription: 'Paket lengkap pembuatan website dari desain UI/UX hingga deploy ke server. Termasuk domain dan SSL gratis untuk tahun pertama.',
    priceStart: 'Mulai Rp 1.500.000', icon: 'Globe', isActive: true, order: 1,
    scope: ['Desain UI/UX Premium', 'Mobile Responsive', 'SEO Basic Setup', 'Integrasi WhatsApp', 'Admin Dashboard'],
    deliverables: ['Source Code', 'Akses Hosting', 'Manual Book', 'Garansi Bug 3 Bulan']
  },
  {
    id: 's2', title: 'Instalasi CCTV & Networking', slug: 'instalasi-cctv-networking', category: 'Infrastructure',
    description: 'Amankan aset kantor dengan sistem pengawasan 24 jam.',
    fullDescription: 'Layanan instalasi kabel LAN (Structured Cabling) dan pemasangan titik kamera CCTV Hikvision/Dahua dengan akses pantau via HP.',
    priceStart: 'Survey Gratis', icon: 'Video', isActive: true, order: 2,
    scope: ['Survey Lokasi', 'Penarikan Kabel', 'Setting DVR/NVR', 'Konfigurasi Online Viewing'],
    deliverables: ['Layout Titik Kamera', 'Dokumentasi Instalasi', 'Training User']
  },
  {
    id: 's3', title: 'Automasi Laporan Keuangan', slug: 'automasi-laporan-keuangan', category: 'Automation',
    description: 'Ubah data manual Excel menjadi dashboard otomatis.',
    fullDescription: 'Kami membangun sistem database sederhana menggunakan Google Sheets atau SQL untuk mengotomatisasi laporan penjualan harian Anda.',
    priceStart: 'Mulai Rp 750.000', icon: 'Database', isActive: true, order: 3,
    scope: ['Analisa Alur Data', 'Cleaning Data', 'Pembuatan Script Automasi', 'Visualisasi Dashboard (Looker Studio)'],
    deliverables: ['Dashboard Link', 'Video Tutorial']
  }
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'p1', name: 'Laptop Dell Latitude 7490 (Second Like New)', slug: 'dell-7490', sku: 'LAP-001',
    category: 'Laptops', description: 'Laptop bisnis tangguh dengan prosesor i7 Gen 8. Cocok untuk kerja berat dan multitasking. Kondisi 95% mulus.',
    regularPrice: 5500000, promoPrice: 4950000, stock: 5, status: 'published', featured: true,
    images: ['https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=500&q=60'],
    specifications: [{ label: 'Processor', value: 'Intel Core i7-8650U' }, { label: 'RAM', value: '16GB DDR4' }, { label: 'SSD', value: '512GB NVMe' }],
    seo: { title: 'Jual Laptop Dell Latitude Murah', description: '' }
  },
  {
    id: 'p2', name: 'Paket Kasir Android + Printer Thermal', slug: 'paket-kasir', sku: 'POS-002',
    category: 'Hardware', description: 'Solusi kasir hemat untuk UMKM. Tablet Android 10 inch + Stand + Printer Bluetooth.',
    regularPrice: 2800000, stock: 10, status: 'published', featured: false,
    images: ['https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?auto=format&fit=crop&w=500&q=60'],
    specifications: [{ label: 'Tablet', value: 'Samsung Tab A7 Lite' }, { label: 'Printer', value: 'Thermal 58mm Bluetooth' }],
    seo: { title: 'Paket Kasir Android Lengkap', description: '' }
  }
];

const MOCK_POSTS: BlogPost[] = [
  {
    id: 'b1', title: '5 Tanda Bisnis Anda Butuh Sistem ERP', slug: '5-tanda-bisnis-butuh-sistem-erp', excerpt: 'Jangan tunggu berantakan. Kenali gejala awal operasional bisnis yang mulai overload dan butuh sistemasi.',
    content: 'Banyak bisnis berkembang pesat pada awalnya hanya dengan spreadsheet dan grup chat. Namun saat transaksi, stok, dan tim bertambah, proses manual justru menjadi penghambat utama.\n\n### Tanda Umum yang Perlu Diwaspadai\n- Data penjualan dan stok sering berbeda antara laporan gudang dan keuangan.\n- Pemilik bisnis harus menunggu berhari-hari hanya untuk melihat rekap omzet harian.\n- Proses approval pembelian atau tagihan masih tersebar di pesan chat.\n\n### Langkah Awal Sistemasi\nMulailah dengan memetakan alur kerja yang paling sering menimbulkan kesalahan, rapikan format data, lalu terapkan sistem secara bertahap agar tim mudah beradaptasi.',
    date: '2023-11-15', author: 'Admin Azefine', category: 'Business', tags: ['ERP', 'System', 'Efficiency'], status: 'published',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'b2', title: 'Tips Memilih Laptop untuk Karyawan WFH', slug: 'tips-memilih-laptop-karyawan-wfh', excerpt: 'Spesifikasi minimal yang kami sarankan agar tim Anda tetap produktif tanpa lag saat meeting online.',
    content: 'Perangkat kerja yang lambat menurunkan produktivitas tim jauh lebih besar dibanding selisih harga laptop bisnis yang layak.\n\n### Spesifikasi Minimal yang Direkomendasikan\n- **Processor**: Minimal Intel Core i5 Gen 8 atau Ryzen 5 seri modern.\n- **RAM**: Minimal 16GB agar multitasking browser, dokumen, dan video meeting tetap lancar.\n- **Storage**: Gunakan SSD NVMe minimal 256GB–512GB untuk waktu booting dan akses file yang cepat.\n\nPastikan juga kualitas webcam, mikrofon, dan daya tahan baterai mencukupi untuk jam kerja fleksibel.',
    date: '2023-12-01', author: 'Teknisi IT', category: 'Tech Tips', tags: ['Hardware', 'WFH'], status: 'published',
    imageUrl: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80'
  }
];

const MOCK_ADMIN: User = {
  id: 'admin-001', name: 'Super Admin', email: 'admin@azefine.com', role: 'admin', phone: '08123456789', isActive: true
};

const MOCK_MEMBER: User = {
  id: 'user-001', name: 'Budi Santoso', email: 'user@example.com', role: 'user', phone: '08129876543', isActive: true
};

const DEFAULT_SMTP_CONFIG: SmtpConfig = {
  host: 'smtp.gmail.com', port: '587', user: '', pass: '', fromEmail: 'noreply@azefine.com', isEnabled: false
};

const DEFAULT_PAYMENT_CONFIG: PaymentGatewayConfig = {
  provider: 'manual', isSandbox: true
};

interface DataContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  content: SiteContent;
  updateContent: (newContent: Partial<SiteContent>) => void;
  moveSection: (sectionId: string, direction: 'up' | 'down') => void;
  services: Service[];
  addService: (service: Service) => void;
  updateService: (service: Service) => void; 
  deleteService: (id: string) => void;
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  posts: BlogPost[];
  addPost: (post: BlogPost) => void;
  updatePost: (post: BlogPost) => void; 
  deletePost: (id: string) => void;
  user: User | null;
  allUsers: User[];
  login: (email: string, pass: string) => Promise<User | null>;
  register: (name: string, email: string, pass: string) => Promise<{ user: User | null; error?: string }>;
  logout: () => void;
  addUser: (newUser: Omit<User, 'id'>) => boolean;
  updateUser: (updatedUser: User) => boolean;
  deleteUser: (id: string) => boolean;
  orders: UserOrder[];
  addOrder: (order: UserOrder) => void;
  updateOrder: (id: string, updates: Partial<Pick<UserOrder, 'status' | 'adminNotes'>>) => void;
  updateOrderStatus: (id: string, status: UserOrder['status']) => void;
  deleteOrder: (id: string) => void;
  contactMessages: ContactMessage[];
  addContactMessage: (msg: ContactMessage) => void;
  updateContactMessageStatus: (id: string, status: ContactMessage['status']) => void;
  deleteContactMessage: (id: string) => void;
  smtpConfig: SmtpConfig;
  updateSmtpConfig: (config: SmtpConfig) => void;
  paymentConfig: PaymentGatewayConfig;
  updatePaymentConfig: (config: PaymentGatewayConfig) => void;
  sendEmailSimulation: (to: string, subject: string, body: string) => Promise<boolean>;
  sendOrderConfirmation: (order: UserOrder, customerEmail: string, customerName: string) => Promise<boolean>;
  notifications: Notification[];
  showNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
  uploadFile: (file: File) => Promise<string>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // --- STATE VIA CENTRALIZED STORAGE SERVICE ---
  const [theme, setTheme] = useState<'light' | 'dark'>(() => storageService.getTheme());
  const [content, setContent] = useState<SiteContent>(() => storageService.getContent(MOCK_CONTENT));
  const [services, setServices] = useState<Service[]>(() => storageService.getServices(MOCK_SERVICES));
  const [products, setProducts] = useState<Product[]>(() => storageService.getProducts(MOCK_PRODUCTS));
  const [posts, setPosts] = useState<BlogPost[]>(() => storageService.getPosts(MOCK_POSTS));
  const [orders, setOrders] = useState<UserOrder[]>(() => storageService.getOrders([]));
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() => storageService.getMessages([]));
  const [user, setUser] = useState<User | null>(() => storageService.getUser());
  const [smtpConfig, setSmtpConfig] = useState<SmtpConfig>(() => storageService.getSmtpConfig(DEFAULT_SMTP_CONFIG));
  const [paymentConfig, setPaymentConfig] = useState<PaymentGatewayConfig>(() => storageService.getPaymentConfig(DEFAULT_PAYMENT_CONFIG));
  const [allUsers, setAllUsers] = useState<User[]>(() => storageService.getUsers([MOCK_ADMIN, MOCK_MEMBER]));
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // --- NOTIFICATIONS ---
  const showNotification = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  }, []);

  const reportStorageError = useCallback((result: StorageResult) => {
    if (!result.ok && result.error) {
      showNotification(result.error, 'error');
    }
  }, [showNotification]);

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => { reportStorageError(storageService.setTheme(theme)); }, [theme, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setContent(content)); }, [content, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setServices(services)); }, [services, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setProducts(products)); }, [products, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setPosts(posts)); }, [posts, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setOrders(orders)); }, [orders, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setMessages(contactMessages)); }, [contactMessages, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setUsers(allUsers)); }, [allUsers, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setSmtpConfig(smtpConfig)); }, [smtpConfig, reportStorageError]);
  useEffect(() => { reportStorageError(storageService.setPaymentConfig(paymentConfig)); }, [paymentConfig, reportStorageError]);
  
  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  // Sync dynamic SEO meta title & description from Site Settings
  useEffect(() => {
    if (content.metaTitle) {
      document.title = content.metaTitle;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', content.metaTitle);
    }
    if (content.metaDescription) {
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute('content', content.metaDescription);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', content.metaDescription);
    }
  }, [content.metaTitle, content.metaDescription]);

  const removeNotification = (id: string) => setNotifications(prev => prev.filter(n => n.id !== id));

  // --- MOCK ACTIONS (REPLACING API CALLS) ---

  const uploadFile = async (file: File): Promise<string> => {
    // Compressed persistent dataURL in localStorage mode; swap adapter inside storageService for object storage later.
    return storageService.uploadMedia(file);
  };

  const updateContent = (newContent: Partial<SiteContent>) => {
    setContent(prev => ({ ...prev, ...newContent }));
  };

  const moveSection = (sectionId: string, direction: 'up' | 'down') => {
    const order = [...content.sectionOrder];
    const index = order.indexOf(sectionId as keyof HomepageSectionVisibility);
    if (index === -1) return;
    if (direction === 'up' && index > 0) [order[index], order[index - 1]] = [order[index - 1], order[index]];
    else if (direction === 'down' && index < order.length - 1) [order[index], order[index + 1]] = [order[index + 1], order[index]];
    
    updateContent({ sectionOrder: order });
  };

  // Service CRUD
  const addService = (service: Service) => {
     const newService = { ...service, id: `s-${Date.now()}` };
     setServices(prev => [...prev, newService]);
     showNotification("Layanan berhasil ditambahkan", "success");
  };
  const updateService = (service: Service) => {
     setServices(prev => prev.map(s => s.id === service.id ? service : s));
     showNotification("Layanan berhasil diupdate", "success");
  };
  const deleteService = (id: string) => {
     setServices(prev => prev.filter(s => s.id !== id));
     showNotification("Layanan dihapus", "success");
  };

  // Product CRUD
  const addProduct = (product: Product) => {
     const newProduct = { ...product, id: `p-${Date.now()}` };
     setProducts(prev => [...prev, newProduct]);
     showNotification("Produk berhasil ditambahkan", "success");
  };
  const updateProduct = (product: Product) => {
     setProducts(prev => prev.map(p => p.id === product.id ? product : p));
     showNotification("Produk berhasil diupdate", "success");
  };
  const deleteProduct = (id: string) => {
     setProducts(prev => prev.filter(p => p.id !== id));
     showNotification("Produk dihapus", "success");
  };

  // Post CRUD
  const addPost = (post: BlogPost) => {
     const newPost = { ...post, id: `b-${Date.now()}` };
     setPosts(prev => [...prev, newPost]);
     showNotification("Artikel berhasil dipublish", "success");
  };
  const updatePost = (post: BlogPost) => {
     setPosts(prev => prev.map(p => p.id === post.id ? post : p));
     showNotification("Artikel berhasil diupdate", "success");
  };
  const deletePost = (id: string) => {
     setPosts(prev => prev.filter(p => p.id !== id));
     showNotification("Artikel dihapus", "success");
  };

  // Order & Message Logic
  const addOrder = (order: UserOrder) => {
     const newOrder = { ...order, id: `ORD-${Date.now().toString().slice(-6)}` };
     setOrders(prev => [newOrder, ...prev]);
  };
  
  const updateOrder = (id: string, updates: Partial<Pick<UserOrder, 'status' | 'adminNotes'>>) => {
     setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
     showNotification('Detail pesanan berhasil diperbarui', 'success');
  };

  const updateOrderStatus = (id: string, status: UserOrder['status']) => {
     setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
     showNotification(`Status pesanan diubah ke ${status}`, "success");
  };

  const deleteOrder = (id: string) => {
     setOrders(prev => prev.filter(o => o.id !== id));
     showNotification('Pesanan berhasil dihapus', 'success');
  };

  const addContactMessage = (msg: ContactMessage) => {
     const newMsg = { ...msg, id: `msg-${Date.now()}` };
     setContactMessages(prev => [newMsg, ...prev]);
  };

  const updateContactMessageStatus = (id: string, status: ContactMessage['status']) => {
     setContactMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
     showNotification('Status pesan berhasil diperbarui', 'success');
  };

  const deleteContactMessage = (id: string) => {
     setContactMessages(prev => prev.filter(m => m.id !== id));
     showNotification('Pesan berhasil dihapus', 'success');
  };

  // Auth Logic (Local Mode)
  const login = async (email: string, pass: string): Promise<User | null> => {
     // Simulate Network Delay
     await new Promise(r => setTimeout(r, 800));

     const normalizedEmail = email.trim().toLowerCase();
     const existing = allUsers.find(u => u.email.toLowerCase() === normalizedEmail);

     if (existing && existing.isActive === false) {
        showNotification("Akun Anda sedang dinonaktifkan. Hubungi administrator.", "error");
        return null;
     }

     if (normalizedEmail === 'admin@azefine.com' && pass === 'admin123') {
        const adminUser = existing ? { ...existing, role: existing.role || 'admin' } : MOCK_ADMIN;
        setUser(adminUser);
        reportStorageError(storageService.setUser(adminUser));
        showNotification("Login berhasil sebagai Admin", "success");
        return adminUser;
     }

     if (existing && existing.password) {
        if (existing.password === pass) {
           const sessionUser = { ...existing };
           delete sessionUser.password;
           setUser(sessionUser);
           reportStorageError(storageService.setUser(sessionUser));
           showNotification("Login berhasil", "success");
           return sessionUser;
        }
        showNotification("Email atau password salah", "error");
        return null;
     }

     if (normalizedEmail && normalizedEmail !== 'fail') {
        // Allow any other unregistered email to login as 'Member' for local prototype purposes
        const memberUser: User = existing
           ? { ...existing }
           : { ...MOCK_MEMBER, email: email.trim(), name: email.split('@')[0], isActive: true };
        setUser(memberUser);
        reportStorageError(storageService.setUser(memberUser));
        showNotification("Login berhasil", "success");
        return memberUser;
     }
     
     showNotification("Email atau password salah", "error");
     return null;
  };

  const register = async (
     name: string,
     email: string,
     pass: string
  ): Promise<{ user: User | null; error?: string }> => {
     await new Promise(r => setTimeout(r, 500));

     const trimmedName = name.trim();
     const trimmedEmail = email.trim();
     const normalizedEmail = trimmedEmail.toLowerCase();
     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

     if (!trimmedName) {
        const msg = 'Nama lengkap wajib diisi.';
        showNotification(msg, 'error');
        return { user: null, error: msg };
     }
     if (!emailRegex.test(trimmedEmail)) {
        const msg = 'Format email tidak valid.';
        showNotification(msg, 'error');
        return { user: null, error: msg };
     }
     if (pass.length < 6) {
        const msg = 'Password minimal 6 karakter.';
        showNotification(msg, 'error');
        return { user: null, error: msg };
     }
     if (allUsers.some(u => u.email.toLowerCase() === normalizedEmail)) {
        const msg = 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.';
        showNotification(msg, 'error');
        return { user: null, error: msg };
     }

     const newUser: User = {
        id: `usr-${Date.now()}`,
        name: trimmedName,
        email: trimmedEmail,
        role: 'user', // Always default to 'user' on self-registration
        password: pass,
        isActive: true,
     };
     const sessionUser: User = { ...newUser };
     delete sessionUser.password;

     setAllUsers(prev => [newUser, ...prev]);
     setUser(sessionUser);
     reportStorageError(storageService.setUser(sessionUser));
     showNotification('Pendaftaran berhasil! Selamat datang.', 'success');
     return { user: sessionUser };
  };

  const logout = () => {
     setUser(null);
     reportStorageError(storageService.clearUser());
     showNotification("Logout berhasil", "info");
  };

  const addUser = (newUser: Omit<User, 'id'>): boolean => {
     const normalizedEmail = newUser.email.trim().toLowerCase();
     if (allUsers.some(u => u.email.toLowerCase() === normalizedEmail)) {
        showNotification('Email sudah terdaftar.', 'error');
        return false;
     }
     const created: User = {
        ...newUser,
        id: `usr-${Date.now()}`,
        email: newUser.email.trim(),
        name: newUser.name.trim(),
        isActive: newUser.isActive ?? true,
     };
     setAllUsers(prev => [created, ...prev]);
     showNotification('Pengguna baru berhasil ditambahkan', 'success');
     return true;
  };

  const updateUser = (updatedUser: User): boolean => {
     const normalizedEmail = updatedUser.email.trim().toLowerCase();
     if (allUsers.some(u => u.id !== updatedUser.id && u.email.toLowerCase() === normalizedEmail)) {
        showNotification('Email sudah digunakan oleh pengguna lain.', 'error');
        return false;
     }
     if (user && user.id === updatedUser.id) {
        if (user.role === 'admin' && updatedUser.role !== 'admin') {
           showNotification('Anda tidak dapat menurunkan role akun sendiri.', 'error');
           return false;
        }
        if (updatedUser.isActive === false) {
           showNotification('Anda tidak dapat menonaktifkan akun sendiri.', 'error');
           return false;
        }
     }

     const existing = allUsers.find(u => u.id === updatedUser.id);
     const merged: User = {
        ...existing,
        ...updatedUser,
        email: updatedUser.email.trim(),
        name: updatedUser.name.trim(),
        password: updatedUser.password && updatedUser.password.trim() !== ''
           ? updatedUser.password
           : existing?.password,
     };

     if (user && user.id === updatedUser.id) {
        const sessionCopy = { ...merged };
        delete sessionCopy.password;
        setUser(sessionCopy);
        reportStorageError(storageService.setUser(sessionCopy));
     }
     setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? merged : u));
     showNotification('Data pengguna berhasil diperbarui', 'success');
     return true;
  };

  const deleteUser = (id: string): boolean => {
     if (user && user.id === id) {
        showNotification('Anda tidak dapat menghapus akun yang sedang login.', 'error');
        return false;
     }
     setAllUsers(prev => prev.filter(u => u.id !== id));
     showNotification('Pengguna berhasil dihapus', 'success');
     return true;
  };

  // Mocks
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');
  const updateSmtpConfig = (c: SmtpConfig) => setSmtpConfig(c);
  const updatePaymentConfig = (c: PaymentGatewayConfig) => setPaymentConfig(c);
  const sendEmailSimulation = async () => true;
  const sendOrderConfirmation = async () => true;

  return (
    <DataContext.Provider value={{
      theme, toggleTheme,
      content, updateContent, moveSection,
      services, addService, updateService, deleteService,
      products, addProduct, updateProduct, deleteProduct,
      posts, addPost, updatePost, deletePost,
      user, allUsers, login, register, logout, addUser, updateUser, deleteUser,
      orders, addOrder, updateOrder, updateOrderStatus, deleteOrder,
      contactMessages, addContactMessage, updateContactMessageStatus, deleteContactMessage,
      smtpConfig, updateSmtpConfig,
      paymentConfig, updatePaymentConfig, 
      sendEmailSimulation, sendOrderConfirmation,
      notifications, showNotification, removeNotification, uploadFile
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within a DataProvider");
  return context;
};

export const AppDataContext = DataContext;
export const AppDataProvider = DataProvider;
export const useAppData = useData;