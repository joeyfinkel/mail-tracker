# Inkling logo

An open envelope letting out a drop of ink: your email was read.

| File                            | Use it for                                             |
| ------------------------------- | ------------------------------------------------------ |
| `icon`                          | App icon, 32 pixels and larger                         |
| `icon-small`                    | App icon below 32 pixels, with fewer and larger shapes |
| `icon-square`                   | Places that round the corners themselves, such as iOS  |
| `logo-on-light`, `logo-on-dark` | Icon and name together                                 |
| `logo-black`, `logo-white`      | Icon and name in a single color                        |
| `mark-*`                        | The symbol without its tile                            |
| `wordmark-*`                    | The name alone                                         |

`svg/` holds the originals and `png/` the exports. The name is drawn in Manrope Bold and converted to shapes, so no font is needed.

Colors: ink `#1D2466`, drop on ink `#8FA2FF`, drop on white `#5A70F5`.

`concepts/` keeps the four original directions. Concept D was chosen.

These files are also used in `apps/web/public`, `apps/extension/public/icon`, and as components in `packages/ui/src/logo.tsx` and `logo-mark.tsx`. Update them together.
