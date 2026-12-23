<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/svg/logo-on-dark.svg">
  <img alt="Inkling" height="56" src="brand/svg/logo-on-light.svg">
</picture>

Workspace generated with @jfdevelops/cli.

- `apps/web`: inkling-web
- `brand`: the logo in every variant

Packages build on their own until you link them with workspace dependencies.

CI checks only the packages a change affects and the packages that depend on them.
