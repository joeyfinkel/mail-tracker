declare module 'cloudflare:workers' {
  export const env: {
    APP_ORIGIN?: string;
    DB: import('@cloudflare/workers-types').D1Database;
    GOOGLE_CLIENT_ID?: string;
    GOOGLE_CLIENT_SECRET?: string;
    OWNER_EMAIL?: string;
  };
}
