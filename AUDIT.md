# AUDIT TEKNIS — Azefine Worker

> **Status Audit**: Read-Only (tidak ada kode aplikasi yang diubah).  
> **Tanggal Audit**: 19 Desember 2026  
> **Stack Saat Ini**: React 18.2, Vite 5.4.21, React Router DOM 6.18 (`HashRouter`), Tailwind CSS (via Play CDN), `lucide-react` 0.292.0, `axios` 1.6.0 (tidak terpakai), persistensi lokal via `localStorage`.

---

## Ringkasan Eksekutif

Aplikasi **Azefine Worker** dapat dibangun (`npm run build` sukses) dan halaman publik dasar sudah tampil baik. Namun, terdapat **temuan kritis (P0)** yang membuat panel `/admin` belum fungsional (seluruh tab CRUD terpotong menjadi placeholder), autentikasi & proteksi route `/admin` belum aman, artikel blog menyisipkan paragraf *Lorem Ipsum* hardcoded, dan upload gambar memakai `blob:` URL sementara yang hilang saat reload.

| Prioritas | Jumlah Temuan | Fokus Utama |
| :--- | :---: | :--- |
| **P0 — Kritis / Bug** | 8 | Tab `/admin` stub, auth hardcoded & bypass `localStorage`, konten *Lorem Ipsum*, `blob:` URL rusak saat reload, `CloudUpload` hilang di `lucide-react`, dark mode tidak terbaca, dll. |
| **P1 — Fitur CMS Kurang** | 7 | Bagian Client Side hardcoded, `services`/`products`/`blog` tidak dirender di Home, tidak ada draft/publish blog, tidak ada Media Library & Site Settings, form registrasi palsu. |
| **P2 — Polish / UI / Infra** | 8 | Dead links & tombol tanpa aksi, hotlink gambar pihak ketiga, duplikasi toast, chunk > 500 kB, Tailwind Play CDN warning, tidak ada `tsconfig.json`/`lint`, kesiapan K8s. |

---

## 1. Arsitektur & Data Layer

### 1.1 Daftar Semua Route / Halaman (`App.tsx`)

| Path | Komponen | Layout | Kategori | Proteksi |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `Home` | `<Layout>` (Navbar + Footer + Toast) | Client Side | Publik (+ `AdminToolbar` bila admin) |
| `/about` | `About` | `<Layout>` | Client Side | Publik (+ `AdminToolbar` bila admin) |
| `/services` | `Services` | `<Layout>` | Client Side | Publik (form konsultasi butuh login) |
| `/store` | `Store` | `<Layout>` | Client Side | Publik |
| `/store/:id` | `ProductDetail` | `<Layout>` | Client Side | Publik (checkout butuh login) |
| `/blog` | `Blog` | `<Layout>` | Client Side | Publik |
| `/blog/:id` | `BlogPostDetail` | `<Layout>` | Client Side | Publik |
| `/contact` | `Contact` | `<Layout>` | Client Side | Publik |
| `/user-dashboard` | `UserDashboard` | `<Layout>` | Member Side | Redirect ke `/login` di `useEffect` (client-only) |
| `/login` | `Login` | Tanpa `<Layout>` | Auth | Publik (auto-redirect jika sudah login) |
| `/admin` | `Admin` | Tanpa `<Layout>` | Admin Side | Cek `user.role === 'admin'` di `useEffect` (client-only) |
| `*` *(tidak ada)* | — | — | Error / 404 | **Belum tersedia** (route tak dikenal menampilkan layar kosong) |

### 1.2 Di Mana Data Disimpan?

- **Positif**: Seluruh pemanggilan `localStorage` **sudah terpusat** di `context/DataContext.tsx` (tidak ada komponen halaman yang memanggil `localStorage` langsung).
- **8 Kunci `localStorage` aktif** (penamaan prefix tidak konsisten antara `azf_*` dan `azefine_*`):
  - `azf_theme`, `azf_content`, `azf_services`, `azf_products`, `azf_posts`, `azf_orders`, `azf_messages`, `azefine_user`.
- **State yang TIDAK dipersist** (reset setiap refresh): `smtpConfig`, `paymentConfig`, `allUsers` (`context/DataContext.tsx:185-188`).
- **Tidak ada error handling**: `JSON.parse(saved)` (`DataContext.tsx:151-181`) dan `localStorage.setItem(...)` (`DataContext.tsx:192-198`) tidak dibungkus `try/catch`. Jika data rusak atau kuota penuh, aplikasi langsung crash (blank screen).
- **Belum ada abstraction/service layer**: `DataContext.tsx` (372 baris) mencampur mock data, state UI, toast notifikasi, auth, dan persistence dalam satu file.

### 1.3 Audit Gambar Base64 di `localStorage`

- **Tidak ditemukan** penggunaan `FileReader`, `readAsDataURL`, atau penyimpanan string base64 di `localStorage` (aman dari risiko kuota base64 untuk saat ini).
- **Masalah pengganti (P0)**: `uploadFile()` di `context/DataContext.tsx:216-225` menggunakan `URL.createObjectURL(file)` yang **hanya hidup selama sesi tab aktif**. Setelah refresh halaman, semua URL `blob:...` menjadi gambar rusak. Tidak ada pemanggilan `URL.revokeObjectURL` sehingga berpotensi memicu memory leak kecil.
- Di `pages/ProductDetail.tsx:74`, upload bukti pembayaran bahkan mengabaikan file yang dipilih dan menyimpan URL mock `https://via.placeholder.com/300x400.png?text=Bukti+Transfer`.

---

## 2. Client Side vs Admin Side (Konsep WordPress / CMS)

### 2.1 Kondisi Panel Admin (`/admin`)

- Di `pages/Admin.tsx:417-436`, meskipun handler CRUD (`saveProduct`, `saveService`, `savePost`, `saveUser`, `saveProfile`) sudah didefinisikan, **UI untuk seluruh 7 tab (`orders`, `inquiries`, `products`, `services`, `blog`, `users`, `settings`) masih berupa placeholder**:
  > `"UI for {activeTab} is preserved. Uploads now route to MinIO Object Storage."`
- Tab `dashboard` (`Admin.tsx:418-425`) hanya menampilkan 4 baris teks statis (revenue, jumlah order, jumlah produk). Variabel `lowStockProducts`, `unreadMessages`, `revenueData`, `revenueLabels` didefinisikan namun tidak pernah dirender.
- Akibatnya, saat ini admin hanya bisa mengedit sebagian konten di `/` dan `/about` melalui `SideEditor`.

### 2.2 Bagian Client Side yang Masih Hardcoded (Belum Bisa Diedit dari Admin)

| Halaman | Bagian yang Masih Hardcoded |
| :--- | :--- |
| **Home** (`pages/Home.tsx`) | • Section `services`, `products`, dan `blog` ada di `sectionOrder` & `sectionVisibility` (`DataContext.tsx:28-29`), tetapi **tidak ada di `SECTION_COMPONENTS`** (`Home.tsx:74-356`), sehingga tidak pernah tampil di Home.<br>• Badge hero (`"Solusi Teknologi Terintegrasi"`), label tombol CTA hero & CTA akhir, kartu floating (`"Growth +125%"`, `"Status System Optimized"`).<br>• Judul & subjudul section (`"Transformasi Bisnis"`, `"Lingkup Kapabilitas"`, `"Proses Kerja"`, `"Kenapa Memilih Azefine?"`), label `"Problems"`/`"Solutions"`, subteks kartu kapabilitas, dan kartu `"Future Ready"`.<br>• `SideEditor` belum mengizinkan edit `padding` (dan `align` di luar `hero`). |
| **Tentang** (`pages/About.tsx`) | • Hero intro (`"Solusi Fleksibel untuk Eksekusi Bisnis"`), foto tim Unsplash (`line 93`), floating badge (`"Custom Solutions"`), kartu `"Entitas Kerja"` & `"Executor Teknis"`, heading/subjudul section, dan CTA `"Siap Berkolaborasi?"`. |
| **Layanan** (`pages/Services.tsx`) | • Tidak punya `AdminToolbar` / inline editor. Hero banner, teks intro, blok `"Tidak Menemukan yang Anda Cari?"`, `"Mengapa Memilih Kami?"` (3 kartu statis), notice `"Layanan Fleksibel"`, dan CTA akhir.<br>• Field `service.icon` & `service.image` tidak dirender (`<Zap />` dan `<Settings />` hardcoded). |
| **Toko & Produk** (`pages/Store.tsx`, `pages/ProductDetail.tsx`) | • `city`, `rating`, `sold` di-generate ulang dengan `Math.random()` setiap render (`Store.tsx:59-65`).<br>• Di detail produk: rating `4.9`, `"Terjual 100+"`, `"Diskusi (12)"`, profil `"Azefine Official Store / Jakarta Selatan"`, dan rekening `"BCA: 1234567890"` (`ProductDetail.tsx:263`).<br>• `product.slug` dan `product.seo` tidak dipakai di route/meta. |
| **Blog & Artikel** (`pages/Blog.tsx`, `pages/BlogPostDetail.tsx`) | • Hero intro & CTA bawah masih hardcoded.<br>• Paragraf hardcoded `"Mengapa Ini Penting?"`, `"Langkah Implementasi"`, dan **Lorem Ipsum** (`BlogPostDetail.tsx:92-108`) tampil di **setiap artikel**.<br>• Estimasi `"5 min read"`, label `"Tech Lead & Writer"`, dan progress bar `w-1/3` hardcoded.<br>• Render konten hanya `split('\n')` ke `<p>` (`BlogPostDetail.tsx:88`), sehingga gambar Markdown `![...](url)` dari editor admin tidak akan ter-render sebagai gambar. |
| **Global / Settings** (`components/Layout.tsx`, `index.html`, `pages/Contact.tsx`) | • Logo, deskripsi footer, daftar link footer, copyright, dan link sosial media.<br>• `content.contactInfo` hanya dipakai di `/contact`, belum dipakai di Footer atau tombol WhatsApp.<br>• `"Coverage Area"` & kutipan bawah di `/contact`.<br>• Tidak ada pengaturan Site Title, Meta Description, OG Image, Favicon, dan rekening bank di `SiteContent`. |

### 2.3 Kelengkapan Fitur WP-Admin

| Modul CMS | Status Tipe Data | Status UI `/admin` | Catatan Kekurangan |
| :--- | :---: | :---: | :--- |
| **Blog** | Parsial | Placeholder | Tidak ada status `draft`/`published`, `slug`, maupun manajemen kategori. Belum ada editor Markdown/Rich Text & parser konten aman. |
| **Layanan** | Cukup | Placeholder | `icon` & `image` belum dirender di sisi client. |
| **Toko (Produk)** | Lengkap | Placeholder | Punya `status`, `sku`, `specifications`, `seo`, namun `seo` dan `slug` belum dipakai di sisi client. |
| **Media / Gambar** | Tidak ada | Tidak ada | Belum ada Media Library terpusat; masih bergantung pada `blob:` sementara. |
| **Site Settings** | Parsial | Placeholder | Belum ada editor untuk logo, favicon, footer, media sosial, kontak, rekening pembayaran, maupun SEO global. |
| **Orders & Inquiries** | Ada | Placeholder | Tidak ada UI manajemen status order & inbox pesan (`status: 'new' | 'read' | 'replied'`). |

### 2.4 Pemisahan Layout & Proteksi Route `/admin`

- **Pemisahan Layout**: Sudah baik. `/admin` dan `/login` tidak dibungkus `<Layout>`, sehingga bebas dari Navbar/Footer publik.
- **Proteksi `/admin`**: **Tidak aman untuk produksi.** Validasi hanya berjalan di sisi klien (`Admin.tsx:73-82`) membaca objek `user` dari `localStorage` (`azefine_user`). Siapa pun dapat memodifikasi `role` menjadi `"admin"` lewat DevTools browser.

---

## 3. Bug, UX & Kualitas Kode

### 3.1 Dead Links, Tombol Tidak Berfungsi & Fitur Dummy/Mock

- `components/Layout.tsx:206-210`: 4 tautan sosial media Footer memakai `href="#"` dengan kotak persegi polos (`<div>`) bukan ikon.
- `pages/Login.tsx:112`: Tautan `"Lupa password?"` memakai `href="#"`.
- `pages/Login.tsx:83-92`: Mode `"Daftar Akun Baru"` tidak memiliki state untuk `"Nama Lengkap"` dan tetap memanggil `login()`.
- `pages/ProductDetail.tsx:142`: `"Diskusi (12)"` terlihat interaktif (`cursor-pointer`) tanpa aksi.
- `pages/ProductDetail.tsx:195`: Tombol `"Follow"` tanpa `onClick`.
- `pages/ProductDetail.tsx:279-285`: Tombol `"Chat"` dan `"Share"` tanpa `onClick`.
- `pages/ProductDetail.tsx:292`: Tombol `"Ingatkan Saya"` (stok kosong) tanpa `onClick`.
- `pages/ProductDetail.tsx:241-246`: Nesting `<Button>` di dalam `<summary>` — rawan konflik event klik / aksesibilitas.
- `pages/BlogPostDetail.tsx:120-122`: Tombol `"Share"` tanpa `onClick`.
- `pages/BlogPostDetail.tsx:35-37`: Reading progress bar statis `w-1/3` (tidak mengikuti posisi scroll).
- `pages/Services.tsx:358-363`: Tombol `"Hubungi WhatsApp"` mengarah ke `/contact`, bukan URL `wa.me`.
- `pages/Contact.tsx:33`: `console.log("Integrasi Monix: ...")` tersisa di kode.
- `pages/Admin.tsx:434`: Tombol `"Reload Data"` hanya memanggil `window.location.reload()`.
- `context/DataContext.tsx:345-346`: `sendEmailSimulation` & `sendOrderConfirmation` hanya fungsi kosong `async () => true`.
- `pages/BlogPostDetail.tsx:30`: Fallback Unsplash memakai `parseInt(post.id)` yang menghasilkan `NaN` untuk ID seperti `'b1'`.

### 3.2 Penggunaan `alert()` / `confirm()` / `prompt()`

- **Bersih (0 temuan)** di seluruh kode sumber (`App.tsx`, `components/`, `context/`, `pages/`). Seluruh notifikasi sudah memakai toast custom melalui `showNotification`.
- **Bug minor terkait toast**: `Admin.tsx` memanggil `showNotification` lagi setelah `addProduct`/`updateProduct`/`addService`/`updateService`/`addPost`/`updatePost` yang sudah memicu toast di `DataContext.tsx`, menyebabkan toast tampil ganda.

### 3.3 Konsistensi Dark Mode & Responsivitas Mobile

- **`pages/UserDashboard.tsx:113`**: Harga pesanan memakai `dark:text-brand-darker` (`#042F2E`, hampir hitam) di atas kartu gelap (`#1E293B`) — **teks nyaris tidak terbaca**.
- **`pages/Store.tsx:150,160,296,297`**: Input harga Min/Max belum memiliki `dark:text-white`.
- **`pages/Store.tsx:267`**: Dropdown urutkan pada filter mobile drawer belum memiliki `dark:text-white`.
- **`pages/ProductDetail.tsx:251,255,259`**: Input form checkout belum memiliki `dark:text-white`.
- **`pages/ProductDetail.tsx:110`**: Kontainer gambar utama produk selalu `bg-white` (terlalu kontras di dark mode).
- **`pages/Services.tsx:101` & `pages/Store.tsx:71`**: Sticky filter bar `top-20` berpotensi bertumpuk/bercelah dengan Navbar yang tingginya berubah saat scroll.
- **`pages/BlogPostDetail.tsx:35`**: Progress bar `fixed top-0 z-50` bertumpuk dengan Navbar (`z-50`).
- **`pages/About.tsx:98`**: Badge `-bottom-6 -right-6` berpotensi memicu overflow horizontal di layar mobile kecil.
- **`pages/Store.tsx:175`**: Empty state memakai hotlink eksternal `https://assets.tokopedia.net/...`.
- **`pages/Home.tsx:344`, `pages/Services.tsx:89`, `pages/About.tsx:140`**: Pattern background memakai CDN eksternal `transparenttextures.com`.

### 3.4 Penyebab Warning / Error Build & Console Saat Ini

1. **Build Warning (`npm run build`)**:
   ```text
   (!) Some chunks are larger than 500 kB after minification.
   dist/assets/index-DU8e6otj.js  614.03 kB │ gzip: 154.47 kB
   ```
   Penyebab: seluruh halaman & `lucide-react` di-bundle ke 1 file JS tanpa code-splitting (`React.lazy` / `manualChunks`).
2. **Lint Script Error (`npm run lint`)**:
   ```text
   error: Script not found "lint"
   ```
   Penyebab: `package.json` belum memiliki script `lint`, `tsconfig.json`, `typescript`, maupun `eslint`.
3. **Browser Console Warning (`index.html:14`)**:
   Memuat `https://cdn.tailwindcss.com` memicu warning *"should not be used in production"* di console browser, sekaligus rawan FOUC dan tidak berfungsi offline/intranet. Selain itu class `prose` di `About.tsx` dan `BlogPostDetail.tsx` tidak aktif tanpa plugin `@tailwindcss/typography`.
4. **Hidden Error di `pages/Admin.tsx:7`**:
   Mengimpor `CloudUpload` yang **tidak ada** di `lucide-react@0.292.0` (`CloudUpload exists: false`). Saat ini tidak memutus `vite build` hanya karena unused import terhapus oleh tree-shaking, tetapi akan gagal begitu dipakai atau diperiksa TypeScript.

---

## 4. Kesiapan Deploy ke Kubernetes

Agar frontend mudah dihubungkan kembali ke backend API & database permanen di cluster Kubernetes:

1. **Env & API Base URL**: Tambahkan `.env.example` dengan `VITE_API_BASE_URL=/api` (hindari hardcode URL server). Untuk 1 image container lintas env (staging/prod), pertimbangkan injeksi runtime config via `/config.js` (ConfigMap K8s).
2. **Pemisahan Service/Repository Layer**: Pecah `DataContext.tsx` agar operasi data melewati interface abstrak (`dataService`: `localAdapter` untuk dev/preview vs `httpAdapter` berbasis `axios`/`fetch` untuk API backend). Hapus `axios` dari `package.json` bila memilih `fetch`, atau manfaatkan kembali secara terstruktur.
3. **Migrasi Tailwind ke Build Time**: Pindahkan konfigurasi Tailwind dari `<script src="https://cdn.tailwindcss.com">` ke pipeline build Vite (`@tailwindcss/vite` atau PostCSS) agar CSS terkompilasi, ter-hash, dan tidak bergantung pada CDN luar di jaringan K8s.
4. **Routing SPA & Ingress**: `HashRouter` saat ini aman tanpa rewrite rule, namun untuk SEO dan webhook pembayaran (Midtrans/Xendit), pertimbangkan migrasi ke `BrowserRouter` + fallback `try_files $uri /index.html;` di Nginx/Ingress K8s.
5. **Upload Media Permanen**: Ganti `URL.createObjectURL` dengan alur upload ke backend / object storage (S3/MinIO/GCS atau presigned URL) serta bersihkan seluruh referensi placeholder/hotlink pihak ketiga.
6. **Auth & Session Produksi**: Pindahkan seluruh proses login, registrasi, hashing password, dan cek role admin ke backend (pakai cookie `HttpOnly; Secure; SameSite` atau token `Authorization: Bearer` di memori, bukan objek `user.role` mentah di `localStorage`).
7. **Container, Health Check & CI/CD**:
   - Gunakan multi-stage Dockerfile (`node:22-alpine` untuk build → `nginx:alpine` non-root untuk serving `dist/`).
   - Sediakan endpoint `/healthz` dan `/readyz` untuk liveness/readiness probes K8s.
   - Rapikan lockfile tunggal yang konsisten untuk CI (`npm ci` / `bun install --frozen-lockfile`) dan tambahkan `tsconfig.json` + script `typecheck` & `lint`.
   - Tambahkan React `ErrorBoundary` dan bersihkan `console.log` sisa debugging.

---

## Daftar Temuan Berprioritas & Rekomendasi Perbaikan

### P0 — Kritis / Bug (Segera Diperbaiki)

1. **Seluruh UI Tab `/admin` Berupa Placeholder** (`pages/Admin.tsx:417-436`)  
   *Rekomendasi*: Bangun ulang UI lengkap untuk 8 tab (`dashboard`, `orders`, `inquiries`, `products`, `services`, `blog`, `users`, `settings`) terhubung ke `DataContext`/service layer.
2. **Auth Hardcoded & Bypass Proteksi `/admin` via `localStorage`** (`context/DataContext.tsx:303-325`, `pages/Admin.tsx:73-82`)  
   *Rekomendasi*: Saat migrasi ke backend, pindahkan seluruh verifikasi login, hashing password, dan RBAC ke server; di mode lokal beri penanda jelas dan validasi password pada form login serta perbaiki alur registrasi (`pages/Login.tsx:83-92`).
3. **Konten *Lorem Ipsum* & Paragraf Hardcoded pada Semua Artikel Blog** (`pages/BlogPostDetail.tsx:92-108`)  
   *Rekomendasi*: Hapus blok hardcoded/Lorem Ipsum dan render konten artikel asli dengan parser Markdown aman (tanpa `dangerouslySetInnerHTML` mentah / atau dengan sanitizer ketat).
4. **Upload Gambar Memakai `blob:` URL Sementara & Bukti Bayar Mock** (`context/DataContext.tsx:216-225`, `pages/ProductDetail.tsx:74`)  
   *Rekomendasi*: Saat backend siap, unggah file ke Object Storage/API; untuk sementara tampilkan peringatan bahwa file preview tidak persisten atau gunakan endpoint upload backend.
5. **Hidden Import Error `CloudUpload` di `lucide-react@0.292.0`** (`pages/Admin.tsx:7`)  
   *Rekomendasi*: Hapus import `CloudUpload` yang tidak ada/tidak terpakai atau ganti dengan `UploadCloud` / `Upload`.
6. **Kontras Dark Mode Rusak di `UserDashboard`** (`pages/UserDashboard.tsx:113`)  
   *Rekomendasi*: Ganti `dark:text-brand-darker` menjadi `dark:text-brand-light`.
7. **Section `services`, `products`, `blog` Tidak Ada di Home** (`pages/Home.tsx:74-356`)  
   *Rekomendasi*: Implementasikan 3 blok tersebut di `SECTION_COMPONENTS` agar sesuai `sectionOrder` dan `sectionVisibility`.
8. **Tidak Ada `try/catch` pada `localStorage` & Tidak Ada Route 404** (`context/DataContext.tsx:149-198`, `App.tsx`)  
   *Rekomendasi*: Bungkus baca/tulis `localStorage` dengan helper aman (`safeGetStorage`/`safeSetStorage`) dan tambahkan fallback `<Route path="*" ... />`.

### P1 — Fitur CMS Kurang

1. **Lengkapi Field Hardcoded di Home, About, Services, dan Contact** agar semua judul, subjudul, gambar hero/about, kartu keunggulan, dan CTA dapat diedit dari CMS.
2. **Tambahkan `status: 'draft' | 'published'` & `slug` pada `BlogPost`**, serta parser Markdown untuk gambar konten blog dan manajemen kategori terpisah.
3. **Tambahkan Modul `Site Settings` di `SiteContent` & Admin** (logo, favicon, footer, media sosial, info kontak global, nomor rekening bank, dan SEO meta tags).
4. **Persist `smtpConfig`, `paymentConfig`, dan `allUsers`** (saat ini hilang saat reload) serta pisahkan akses data ke service/repository layer agar siap pindah ke REST API.
5. **Hapus Data Acak `Math.random()` di `Store.tsx:59-65`** dan data rating/terjual hardcoded di `ProductDetail.tsx:136-142` — simpan di model `Product` atau sembunyikan sampai ada data transaksi nyata.
6. **Gunakan Field `service.icon`, `service.image`, `product.slug`, dan `product.seo`** yang sudah ada di `types.ts` namun belum dirender.
7. **Tambahkan `AdminToolbar`/Inline Edit atau Tautan Kelola Cepat** pada halaman `Services`, `Store`, dan `Blog`, serta bangun Media Library terpusat.

### P2 — Polish / UI / Kesiapan Produksi

1. **Perbaiki Dead Links & Tombol Tanpa Aksi**: sosial media Footer, `"Lupa password?"`, `"Diskusi"`, `"Follow"`, `"Chat"`, `"Share"`, `"Ingatkan Saya"`, tombol `"Hubungi WhatsApp"` (ubah ke `wa.me`), serta nesting `<Button>` di `<summary>` (`ProductDetail.tsx:241-246`).
2. **Perbaiki Sisa Dark Mode & Layout**: tambah `dark:text-white` pada input `Store.tsx` dan `ProductDetail.tsx`, `dark:bg-slate-800` pada frame gambar produk, sesuaikan `top-20` sticky bar & `z-index` progress bar, dan cegah overflow horizontal badge mobile di `About.tsx:98`.
3. **Hapus Duplikasi Toast** pada handler `Admin.tsx` dan perbaiki fungsi `parseInt(post.id)` di `BlogPostDetail.tsx:30`.
4. **Ganti Aset Eksternal Rapuh**: hotlink Tokopedia (`Store.tsx:175`), `transparenttextures.com`, dan `via.placeholder.com` dengan aset lokal atau SVG inline.
5. **Migrasi Tailwind Play CDN ke Build Time** (hilangkan console warning produksi & aktifkan plugin Typography untuk class `prose`).
6. **Aktifkan Code-Splitting (`React.lazy` / `manualChunks`)** untuk menghilangkan warning chunk > 500 kB (`614.03 kB`).
7. **Tambahkan `tsconfig.json`, `typescript`, dan Script `lint` / `typecheck`** serta bersihkan `console.log("Integrasi Monix...")` dan dependensi tak terpakai (`axios` bila tidak dipakai).
8. **Siapkan `.env.example`, `ErrorBoundary`, & Template Docker/K8s** (multi-stage Nginx non-root, `/healthz`, dan runtime config).
