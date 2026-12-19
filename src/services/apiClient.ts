/**
 * Thin fetch-based API client prepared for switching from local storage mode
 * (VITE_DATA_MODE=local) to a permanent backend API (VITE_DATA_MODE=api)
 * when deploying Azefine Worker to Kubernetes.
 */

export type DataMode = 'local' | 'api';

const RAW_MODE = import.meta.env.VITE_DATA_MODE;
export const DATA_MODE: DataMode = RAW_MODE === 'api' ? 'api' : 'local';

const DEFAULT_API_BASE_URL = 'http://localhost:8080/api';
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).replace(
  /\/+$/,
  ''
);

const DEFAULT_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS) || 10000;

export const isApiMode = (): boolean => DATA_MODE === 'api';

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  timeoutMs?: number;
  token?: string | null;
}

type TokenProvider = () => string | null;
let tokenProvider: TokenProvider = () => null;

export const setApiTokenProvider = (provider: TokenProvider) => {
  tokenProvider = provider;
};

const buildUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
};

const parseJsonSafe = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, timeoutMs = DEFAULT_TIMEOUT_MS, token, headers, ...rest } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const authToken = token !== undefined ? token : tokenProvider();
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...((headers as Record<string, string>) || {}),
  };

  if (!isFormData && body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json';
  }
  if (authToken) {
    finalHeaders.Authorization = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(buildUrl(path), {
      ...rest,
      headers: finalHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
      signal: controller.signal,
    });

    const data = await parseJsonSafe(response);

    if (!response.ok) {
      const payload =
        data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
      const message =
        (payload && typeof payload.message === 'string' && payload.message) ||
        (payload && typeof payload.error === 'string' && payload.error) ||
        `Permintaan API gagal (HTTP ${response.status}).`;
      const code = payload && typeof payload.code === 'string' ? payload.code : undefined;
      throw new ApiError(message, response.status, code, data);
    }

    return data as T;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(`Koneksi ke server melebihi batas waktu (${timeoutMs} ms).`, 408, 'TIMEOUT');
    }
    throw new ApiError('Tidak dapat terhubung ke server API.', 0, 'NETWORK_ERROR', err);
  } finally {
    clearTimeout(timeoutId);
  }
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, 'body' | 'method'>) =>
    apiRequest<T>(path, { ...options, method: 'GET' }),

  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body' | 'method'>) =>
    apiRequest<T>(path, { ...options, method: 'POST', body }),

  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body' | 'method'>) =>
    apiRequest<T>(path, { ...options, method: 'PUT', body }),

  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, 'body' | 'method'>) =>
    apiRequest<T>(path, { ...options, method: 'PATCH', body }),

  delete: <T>(path: string, options?: Omit<RequestOptions, 'body' | 'method'>) =>
    apiRequest<T>(path, { ...options, method: 'DELETE' }),

  uploadMedia: <T = { url: string }>(file: File, path = '/media/upload') => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest<T>(path, { method: 'POST', body: formData });
  },
};
