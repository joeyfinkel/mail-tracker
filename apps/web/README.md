# Mail Tracker web app

The landing page, dashboard and API, built with TanStack Start and deployed to Cloudflare Workers with a D1 database.

## Local setup

1. Create an OAuth client of type **Web application** in [Google Cloud Console](https://console.cloud.google.com/auth/clients). Set its redirect URI to `<APP_ORIGIN>/api/oauth/google/callback`.
2. Copy `.dev.vars.example` to `.dev.vars` and fill it in. Only `OWNER_EMAIL` can sign in.
3. Create the local database: `pnpm db:migrate`.
4. Start the app from the repository root with `pnpm dev`, then open <https://mail-tracker.localhost>.

## Database changes

Edit `src/server/db/schema.ts`, run `pnpm db:generate`, review the SQL in `migrations/`, then run `pnpm db:migrate`. Tests apply every migration to an in-memory D1 database.

## Deploy

1. Set `APP_ORIGIN`, `OWNER_EMAIL`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` with `wrangler secret put <NAME>`.
2. Run `pnpm run deploy`. The first deploy creates the D1 database.
3. Run `pnpm db:migrate:remote`.
