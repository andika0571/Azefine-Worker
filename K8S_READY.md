# Kesiapan Deploy Kubernetes — Azefine Worker

Frontend Azefine Worker saat ini berjalan dalam mode lokal (`VITE_DATA_MODE=local`) menggunakan `src/services/storage.ts`. Ketika backend API dan database permanen sudah siap di Kubernetes, ikuti panduan ringkas berikut.

## 1. Variabel Environment Frontend

Salin `.env.example` menjadi `.env.production` (atau inject saat build Docker/CI):

| Variabel | Default | Fungsi |
| --- | --- | --- |
| `VITE_DATA_MODE` | `local` | Mode data: `local` (`localStorage`) atau `api` (`src/services/apiClient.ts`) |
| `VITE_API_BASE_URL` | `http://localhost:8080/api` | Base URL backend API (di K8s disarankan melalui Ingress `/api`) |
| `VITE_API_TIMEOUT_MS` | `10000` | Batas timeout request API (ms) |
| `VITE_APP_NAME` | `Azefine Worker` | Nama tampilan aplikasi |
| `VITE_MEDIA_UPLOAD_MODE` | `local` | `local` (dataURL terkompresi) atau `api` (object storage / PVC) |

> Catatan: Jangan menaruh secret/password/API key privat pada variabel `VITE_*` karena seluruh variabel `VITE_*` dibundel ke client browser.

## 2. Daftar Endpoint Backend Minimal

Seluruh endpoint mengembalikan JSON standar. Pada error (`4xx`/`5xx`), gunakan format:

```json
{
  "message": "Pesan error yang ramah pengguna",
  "code": "OPTIONAL_ERROR_CODE"
}
```

### Auth & Session
- `POST /api/auth/register` — registrasi user baru (role wajib di-set `user` di server, password di-hash dengan Argon2/bcrypt)
- `POST /api/auth/login` — mengembalikan `{ token, user }`
- `POST /api/auth/logout` — invalidasi sesi/refresh token
- `GET /api/auth/me` — mengambil profil user yang sedang login

### Site Settings (CMS)
- `GET /api/settings` — publik (identitas brand, hero, kontak, footer, SEO)
- `PUT /api/settings` — khusus `admin`

### Services
- `GET /api/services` — publik (filter aktif) / `?includeInactive=true` khusus `admin`
- `POST /api/services` — khusus `admin`
- `PUT /api/services/:id` — khusus `admin`
- `DELETE /api/services/:id` — khusus `admin`

### Products
- `GET /api/products` — publik (hanya `published`) / `?status=all` khusus `admin`
- `GET /api/products/:id` — detail produk publik
- `POST /api/products` — khusus `admin`
- `PUT /api/products/:id` — khusus `admin`
- `DELETE /api/products/:id` — khusus `admin`

### Blog Posts
- `GET /api/posts` — publik (hanya `published`) / `?status=all` khusus `admin`
- `GET /api/posts/:id` — detail artikel publik (`draft` hanya untuk `admin`)
- `POST /api/posts` — khusus `admin`
- `PUT /api/posts/:id` — khusus `admin`
- `DELETE /api/posts/:id` — khusus `admin`

### Orders
- `GET /api/orders` — user hanya melihat miliknya; `admin` melihat semua
- `POST /api/orders` — membuat pesanan baru
- `PATCH /api/orders/:id` — khusus `admin` (ubah status & `adminNotes`)
- `DELETE /api/orders/:id` — khusus `admin`

### Inquiries (Pesan Masuk)
- `POST /api/inquiries` — publik (formulir halaman Kontak)
- `GET /api/inquiries` — khusus `admin`
- `PATCH /api/inquiries/:id` — khusus `admin` (ubah status: `new | read | replied | archived`)
- `DELETE /api/inquiries/:id` — khusus `admin`

### Users & Roles
- `GET /api/users` — khusus `admin` (jangan kirim hash password di response)
- `POST /api/users` — khusus `admin`
- `PUT /api/users/:id` — khusus `admin` (validasi server: cegah hapus/demote/nonaktifkan diri sendiri)
- `DELETE /api/users/:id` — khusus `admin`

### Media Upload
- `POST /api/media/upload` — `multipart/form-data` (validasi MIME `jpg/png/webp/gif`, batas ukuran, simpan ke S3/MinIO/GCS/PVC, kembalikan `{ url }`)

### Health Checks (Kubernetes Probes)
- `GET /healthz` — liveness probe (`200 OK`)
- `GET /readyz` — readiness probe (cek koneksi database sebelum menerima traffic)

## 3. Catatan Keamanan Saat Pindah ke Backend
- Pindahkan seluruh validasi role (`admin`) dan proteksi akun dari frontend (`AdminRoute`) ke middleware backend (RBAC server-side).
- Gunakan HttpOnly/Secure cookie atau Bearer JWT berumur pendek dengan refresh token; jangan menyimpan password plaintext di database maupun `localStorage`.
- Sambungkan `apiClient.ts` melalui adapter pada `DataContext.tsx` / `storageService` sehingga komponen UI di `pages/` dan `src/components/admin/` tidak perlu diubah.
