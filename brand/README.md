# Inkling logo

An open envelope letting out a drop of ink: your email was read.

| File                            | Use it for                                               |
| ------------------------------- | -------------------------------------------------------- |
| `icon`                          | App icon, 32 pixels and larger                           |
| `icon-small`                    | App icon below 32 pixels, with fewer and larger shapes   |
| `icon-square`                   | Places that round the corners themselves, such as iOS    |
| `logo-on-light`, `logo-on-dark` | Icon and name together                                   |
| `logo-black`, `logo-white`      | Icon and name in a single color                          |
| `mark-*`                        | The symbol without its tile                              |
| `wordmark-*`                    | The name alone                                           |
| `link-preview`                  | The picture shown when someone shares a link to the site |

`svg/` holds the originals and `png/` the exports. The name is drawn in Manrope Bold and converted to shapes, so no font is needed.

Colors: ink `#1D2466`, drop on ink `#8FA2FF`, drop on white `#5A70F5`.

## Labels

Copies that are not production carry a label such as "DEV" on the icon.

- **Site:** `pnpm dev` adds it. Set `VITE_APP_LABEL` to change it.
- **Extension:** every build that does not talk to `https://mailinkling.com` has it. Set `WXT_APP_LABEL` to change it.
- **Anywhere else:** use `<Logo label="BETA" />`, or `addIconLabel(svg, 'BETA')` from `@inkling/ui/icon-label` for any square SVG.

## Concepts

`concepts/` keeps the four original directions. Concept D was chosen.

These files are also used in `apps/web/public` (icons and link preview), `apps/extension/public/icon`, and as components in `packages/ui/src/logo.tsx` and `logo-mark.tsx`. Update them together.
