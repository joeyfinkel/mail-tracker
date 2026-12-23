declare module 'cloudflare:workers' {
  export const env: {
    APP_ORIGIN?: string;
    DB: import('@cloudflare/workers-types').D1Database;
    EXTENSION_REDIRECT_ORIGINS?: string;
    GOOGLE_CLIENT_ID?: string;
    GOOGLE_CLIENT_SECRET?: string;
    OWNER_EMAIL?: string;
    TOKEN_ENCRYPTION_KEY?: string;
  };

  export function waitUntil(promise: Promise<unknown>): void;
}
