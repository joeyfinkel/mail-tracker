# Inkling browser extension

Chrome and Firefox builds of the popup, side panel and the button beside Send in Gmail drafts.

## Build

Run `pnpm build`, then load `.output/chrome-mv3` or `.output/firefox-mv3` as an unpacked extension.

Builds talk to `https://inkling.dev.mailinkling.com`. For production, set `WXT_APP_ORIGIN` to the deployed origin, without a trailing slash, when building.

See [PUBLISHING.md](https://github.com/joeyfinkel/mail-tracker/blob/main/apps/extension/PUBLISHING.md) to package and publish a release.

## Rebuild the Firefox package

Needs Node.js 24 and pnpm 10.33.2 on macOS or Linux. From the folder that contains `pnpm-lock.yaml`:

```sh
pnpm install --frozen-lockfile
cd apps/extension
pnpm zip:firefox
```

The result in `.output/firefox-mv3` matches the submitted package.

## Connect

The web app only gives sessions to extensions it knows. Click **Continue with Google** in the popup: if the extension is not allowed yet, the window names the origin to add to `EXTENSION_REDIRECT_ORIGINS` in the web app's configuration.

An unpacked Chrome extension's origin depends on its folder, so it changes if the project moves.
