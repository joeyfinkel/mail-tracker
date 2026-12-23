# Inkling web app

The landing page, dashboard and API, built with TanStack Start and deployed to Cloudflare Workers with a D1 database.

## Local setup

1. Let Portless serve a real domain, because Google rejects `.localhost` redirect addresses. This is needed once per machine and keeps `.localhost` working:

   ```bash
   pnpm exec portless proxy stop
   pnpm exec portless proxy start --tld localhost --tld dev.mailinkling.com
   ```

2. Create an OAuth client of type **Web application** in [Google Cloud Console](https://console.cloud.google.com/auth/clients). Set its redirect URI to `<APP_ORIGIN>/api/oauth/google/callback`.
3. Copy `.dev.vars.example` to `.dev.vars` and fill it in. Only `OWNER_EMAIL` can sign in.
4. Create the local database: `pnpm db:migrate`.
5. Start the app from the repository root with `pnpm dev`, then open <https://inkling.dev.mailinkling.com>.

## Database changes

Edit `src/server/db/schema.ts`, run `pnpm db:generate`, review the SQL in `migrations/`, then run `pnpm db:migrate`. Tests apply every migration to an in-memory D1 database.

## Deploy

The app is served at <https://mailinkling.com>, which `wrangler.jsonc` sets as the custom domain and `APP_ORIGIN`.

1. Run `pnpm run deploy`. The first deploy creates the D1 database.
2. Run `pnpm db:migrate:remote`.
3. Set `OWNER_EMAIL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `EXTENSION_REDIRECT_ORIGINS` with `wrangler secret put <NAME>`. Sign-in fails until they are set.
4. Add `https://mailinkling.com/api/oauth/google/callback` to the OAuth client's redirect URIs.
