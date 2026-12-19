import {
  BlogPost,
  ContactMessage,
  PaymentGatewayConfig,
  Product,
  Service,
  SiteContent,
  SmtpConfig,
  User,
  UserOrder,
} from '../../types';

export const STORAGE_KEYS = {
  THEME: 'azf_theme',
  CONTENT: 'azf_content',
  SERVICES: 'azf_services',
  PRODUCTS: 'azf_products',
  POSTS: 'azf_posts',
  ORDERS: 'azf_orders',
  MESSAGES: 'azf_messages',
  USER: 'azefine_user',
  USERS: 'azf_users',
  SMTP_CONFIG: 'azf_smtp_config',
  PAYMENT_CONFIG: 'azf_payment_config',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export interface StorageResult {
  ok: boolean;
  error?: string;
}

const isBrowserStorageAvailable = (): boolean => {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

/**
 * Safely reads and parses a JSON value from localStorage.
 * Falls back to `fallback` if storage is blocked, empty, corrupt, or fails validation.
 */
export function safeGetItem<T>(
  key: StorageKey,
  fallback: T,
  validator?: (value: unknown) => value is T
): T {
  if (!isBrowserStorageAvailable()) return fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw.trim() === '') return fallback;

    const parsed: unknown = JSON.parse(raw);
    if (validator && !validator(parsed)) {
      console.warn(`[storage] Data untuk "${key}" tidak sesuai format, memakai nilai default.`);
      return fallback;
    }

    return parsed as T;
  } catch (err) {
    console.warn(`[storage] Gagal membaca "${key}" dari localStorage:`, err);
    return fallback;
  }
}

/**
 * Safely serializes and saves a value to localStorage without crashing the UI.
 */
export function safeSetItem<T>(key: StorageKey, value: T): StorageResult {
  if (!isBrowserStorageAvailable()) {
    return { ok: false, error: 'localStorage tidak tersedia di lingkungan ini.' };
  }

  try {
    const serialized = JSON.stringify(value);
    window.localStorage.setItem(key, serialized);
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'QuotaExceededError'
        ? 'Penyimpanan lokal penuh. Hapus sebagian data untuk menyimpan perubahan.'
        : 'Gagal menyimpan data ke penyimpanan lokal.';
    console.warn(`[storage] Gagal menyimpan "${key}":`, err);
    return { ok: false, error: message };
  }
}

/**
 * Safely removes a key from localStorage.
 */
export function safeRemoveItem(key: StorageKey): StorageResult {
  if (!isBrowserStorageAvailable()) {
    return { ok: false, error: 'localStorage tidak tersedia di lingkungan ini.' };
  }

  try {
    window.localStorage.removeItem(key);
    return { ok: true };
  } catch (err) {
    console.warn(`[storage] Gagal menghapus "${key}":`, err);
    return { ok: false, error: 'Gagal menghapus data dari penyimpanan lokal.' };
  }
}

const isStringTheme = (value: unknown): value is 'light' | 'dark' =>
  value === 'light' || value === 'dark';

const isArray = <T,>(value: unknown): value is T[] => Array.isArray(value);

const isUserOrNull = (value: unknown): value is User | null =>
  value === null || (isPlainObject(value) && typeof value.id === 'string' && typeof value.email === 'string');

/**
 * Centralized storage service (single source of truth for client-side persistence).
 * Designed so the underlying adapter can later be swapped to a REST API backend.
 */
export const storageService = {
  getTheme(): 'light' | 'dark' {
    if (!isBrowserStorageAvailable()) return 'light';
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.THEME);
      if (raw === 'dark' || raw === 'light') return raw;
      return safeGetItem<'light' | 'dark'>(STORAGE_KEYS.THEME, 'light', isStringTheme);
    } catch {
      return 'light';
    }
  },
  setTheme(theme: 'light' | 'dark'): StorageResult {
    if (!isBrowserStorageAvailable()) {
      return { ok: false, error: 'localStorage tidak tersedia.' };
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.THEME, theme);
      return { ok: true };
    } catch (err) {
      console.warn('[storage] Gagal menyimpan tema:', err);
      return { ok: false, error: 'Gagal menyimpan preferensi tema.' };
    }
  },

  getContent(defaultContent: SiteContent): SiteContent {
    const saved = safeGetItem<Partial<SiteContent>>(
      STORAGE_KEYS.CONTENT,
      {},
      (val): val is Partial<SiteContent> => isPlainObject(val)
    );

    return {
      ...defaultContent,
      ...saved,
      contactInfo: {
        ...defaultContent.contactInfo,
        ...(isPlainObject(saved.contactInfo) ? saved.contactInfo : {}),
      },
      sectionVisibility: {
        ...defaultContent.sectionVisibility,
        ...(isPlainObject(saved.sectionVisibility) ? saved.sectionVisibility : {}),
      },
      sectionOrder:
        Array.isArray(saved.sectionOrder) && saved.sectionOrder.length > 0
          ? saved.sectionOrder
          : defaultContent.sectionOrder,
      sectionStyles: {
        ...defaultContent.sectionStyles,
        ...(isPlainObject(saved.sectionStyles) ? saved.sectionStyles : {}),
      },
    };
  },
  setContent: (content: SiteContent): StorageResult =>
    safeSetItem(STORAGE_KEYS.CONTENT, content),

  getServices: (fallback: Service[]): Service[] =>
    safeGetItem<Service[]>(STORAGE_KEYS.SERVICES, fallback, isArray<Service>),
  setServices: (services: Service[]): StorageResult =>
    safeSetItem(STORAGE_KEYS.SERVICES, services),

  getProducts: (fallback: Product[]): Product[] =>
    safeGetItem<Product[]>(STORAGE_KEYS.PRODUCTS, fallback, isArray<Product>),
  setProducts: (products: Product[]): StorageResult =>
    safeSetItem(STORAGE_KEYS.PRODUCTS, products),

  getPosts: (fallback: BlogPost[]): BlogPost[] =>
    safeGetItem<BlogPost[]>(STORAGE_KEYS.POSTS, fallback, isArray<BlogPost>),
  setPosts: (posts: BlogPost[]): StorageResult =>
    safeSetItem(STORAGE_KEYS.POSTS, posts),

  getOrders: (fallback: UserOrder[] = []): UserOrder[] =>
    safeGetItem<UserOrder[]>(STORAGE_KEYS.ORDERS, fallback, isArray<UserOrder>),
  setOrders: (orders: UserOrder[]): StorageResult =>
    safeSetItem(STORAGE_KEYS.ORDERS, orders),

  getMessages: (fallback: ContactMessage[] = []): ContactMessage[] =>
    safeGetItem<ContactMessage[]>(STORAGE_KEYS.MESSAGES, fallback, isArray<ContactMessage>),
  setMessages: (messages: ContactMessage[]): StorageResult =>
    safeSetItem(STORAGE_KEYS.MESSAGES, messages),

  getUser: (): User | null =>
    safeGetItem<User | null>(STORAGE_KEYS.USER, null, isUserOrNull),
  setUser: (user: User): StorageResult =>
    safeSetItem(STORAGE_KEYS.USER, user),
  clearUser: (): StorageResult =>
    safeRemoveItem(STORAGE_KEYS.USER),

  getUsers: (fallback: User[]): User[] =>
    safeGetItem<User[]>(STORAGE_KEYS.USERS, fallback, isArray<User>),
  setUsers: (users: User[]): StorageResult =>
    safeSetItem(STORAGE_KEYS.USERS, users),

  getSmtpConfig: (fallback: SmtpConfig): SmtpConfig => {
    const saved = safeGetItem<Partial<SmtpConfig>>(
      STORAGE_KEYS.SMTP_CONFIG,
      {},
      (val): val is Partial<SmtpConfig> => isPlainObject(val)
    );
    return { ...fallback, ...saved };
  },
  setSmtpConfig: (config: SmtpConfig): StorageResult =>
    safeSetItem(STORAGE_KEYS.SMTP_CONFIG, config),

  getPaymentConfig: (fallback: PaymentGatewayConfig): PaymentGatewayConfig => {
    const saved = safeGetItem<Partial<PaymentGatewayConfig>>(
      STORAGE_KEYS.PAYMENT_CONFIG,
      {},
      (val): val is Partial<PaymentGatewayConfig> => isPlainObject(val)
    );
    return { ...fallback, ...saved };
  },
  setPaymentConfig: (config: PaymentGatewayConfig): StorageResult =>
    safeSetItem(STORAGE_KEYS.PAYMENT_CONFIG, config),

  /**
   * Estimates current localStorage footprint in bytes (UTF-16 approx = length * 2).
   */
  getStorageUsageBytes(): number {
    if (!isBrowserStorageAvailable()) return 0;
    try {
      let total = 0;
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (!key) continue;
        const val = window.localStorage.getItem(key) ?? '';
        total += (key.length + val.length) * 2;
      }
      return total;
    } catch {
      return 0;
    }
  },

  /**
   * Compresses and encodes an image file into a persistent base64 dataURL suitable for
   * localStorage mode. Isolated here so it can later be replaced with a Kubernetes/object
   * storage upload endpoint without changing UI components.
   */
  async uploadMedia(file: File): Promise<string> {
    const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const MAX_RAW_BYTES = 10 * 1024 * 1024; // 10 MB input guard
    const MAX_DATAURL_BYTES = 380 * 1024; // ~380 KB target max per compressed image
    const MAX_STORAGE_BYTES = 4.3 * 1024 * 1024; // leave safe headroom under ~5 MB browser quota

    if (!ALLOWED_TYPES.includes(file.type)) {
      throw new Error('Format file tidak didukung. Gunakan gambar JPG, PNG, WebP, atau GIF.');
    }

    if (file.size > MAX_RAW_BYTES) {
      throw new Error('Ukuran file asli terlalu besar (maksimal 10 MB sebelum kompresi).');
    }

    const readAsDataUrl = (input: File): Promise<string> =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Gagal membaca file gambar.'));
        };
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(input);
      });

    const loadImage = (src: string): Promise<HTMLImageElement> =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('File gambar tidak valid atau rusak.'));
        img.src = src;
      });

    const byteSize = (str: string) => str.length * 2;
    const rawDataUrl = await readAsDataUrl(file);
    const img = await loadImage(rawDataUrl);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung kompresi gambar (canvas).');
    }

    const maxDims = [1200, 960, 720, 560];
    const qualities = [0.8, 0.68, 0.56, 0.45, 0.35];

    const encode = (mime: 'image/webp' | 'image/jpeg', maxDim: number, quality: number): string => {
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
      const targetW = Math.max(1, Math.round(img.width * ratio));
      const targetH = Math.max(1, Math.round(img.height * ratio));
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.clearRect(0, 0, targetW, targetH);
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      return canvas.toDataURL(mime, quality);
    };

    // Prefer WebP when browser supports it, otherwise fall back to JPEG
    const testWebp = encode('image/webp', Math.min(img.width, 32), 0.7);
    const preferredMime: 'image/webp' | 'image/jpeg' = testWebp.startsWith('data:image/webp')
      ? 'image/webp'
      : 'image/jpeg';

    let compressed = '';
    for (const dim of maxDims) {
      for (const q of qualities) {
        const candidate = encode(preferredMime, dim, q);
        compressed = candidate;
        if (candidate.length <= MAX_DATAURL_BYTES) {
          break;
        }
      }
      if (compressed && compressed.length <= MAX_DATAURL_BYTES) break;
    }

    if (!compressed || compressed.length > 500 * 1024) {
      throw new Error('Gambar masih terlalu besar setelah dikompresi (maks ~500 KB). Gunakan gambar beresolusi lebih kecil atau URL eksternal.');
    }

    const projectedUsage = storageService.getStorageUsageBytes() + byteSize(compressed);
    if (projectedUsage > MAX_STORAGE_BYTES) {
      throw new Error('Kuota penyimpanan lokal hampir penuh. Hapus gambar/data lama atau gunakan URL gambar eksternal.');
    }

    return compressed;
  },
};
