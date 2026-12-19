/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DATA_MODE?: 'local' | 'api';
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_APP_NAME?: string;
  readonly VITE_MEDIA_UPLOAD_MODE?: 'local' | 'api';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
