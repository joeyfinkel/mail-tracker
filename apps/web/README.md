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

Every push to `main` that passes CI is deployed to <https://mailinkling.com>. The job applies new migrations first and then publishes the app, so the old version briefly runs against the new database. Keep each migration compatible with the version before it: add first, and remove in a later release.

To deploy by hand, run `pnpm run deploy`.

The app's secrets live in Cloudflare and survive deploys: `OWNER_EMAIL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TOKEN_ENCRYPTION_KEY` and `EXTENSION_REDIRECT_ORIGINS`. Change one with `wrangler secret put <NAME>`.

GitHub's `production` environment holds the `CLOUDFLARE_API_TOKEN` secret and the `CLOUDFLARE_ACCOUNT_ID` variable. Only `main` can use them.

## Gmail

Mailboxes are connected in Settings, separately from signing in. In the Google Cloud project, enable the Gmail API and add the `https://www.googleapis.com/auth/gmail.readonly` scope. While the app's publishing status is "Testing", every connected account must be a test user and Google ends its access after 7 days.

A cron trigger syncs every two minutes. To run it locally, request `/cdn-cgi/handler/scheduled` on the development server.

`TOKEN_ENCRYPTION_KEY` encrypts the stored Google access. Changing it means connecting every mailbox again.
