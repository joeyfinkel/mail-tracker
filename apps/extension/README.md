# Mail Tracker browser extension

Chrome and Firefox builds of the popup, side panel and the button beside Send in Gmail drafts.

## Build

Run `pnpm build`, then load `.output/chrome-mv3` or `.output/firefox-mv3` as an unpacked extension.

Builds talk to `https://mail-tracker.dev.jfdevelops.com`. For production, set `WXT_APP_ORIGIN` to the deployed origin, without a trailing slash, when building.

## Connect

The web app only gives sessions to extensions it knows. Click **Continue with Google** in the popup: if the extension is not allowed yet, the window names the origin to add to `EXTENSION_REDIRECT_ORIGINS` in the web app's configuration.

An unpacked Chrome extension's origin depends on its folder, so it changes if the project moves.
