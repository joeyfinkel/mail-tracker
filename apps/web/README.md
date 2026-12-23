# Mail Tracker web app

The landing page, dashboard and API, built with TanStack Start and deployed to Cloudflare Workers with a D1 database.

## Local setup

1. Let Portless serve a real domain, because Google rejects `.localhost` redirect addresses. This is needed once per machine and keeps `.localhost` working:

   ```bash
   pnpm exec portless proxy stop
   pnpm exec portless proxy start --tld localhost --tld dev.jfdevelops.com
   ```

2. Create an OAuth client of type **Web application** in [Google Cloud Console](https://console.cloud.google.com/auth/clients). Set its redirect URI to `<APP_ORIGIN>/api/oauth/google/callback`.
3. Copy `.dev.vars.example` to `.dev.vars` and fill it in. Only `OWNER_EMAIL` can sign in.
4. Create the local database: `pnpm db:migrate`.
5. Start the app from the repository root with `pnpm dev`, then open <https://mail-tracker.dev.jfdevelops.com>.

## Database changes

Edit `src/server/db/schema.ts`, run `pnpm db:generate`, review the SQL in `migrations/`, then run `pnpm db:migrate`. Tests apply every migration to an in-memory D1 database.

## Deploy

1. Set `APP_ORIGIN`, `OWNER_EMAIL`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` with `wrangler secret put <NAME>`.
2. Run `pnpm run deploy`. The first deploy creates the D1 database.
3. Run `pnpm db:migrate:remote`.
