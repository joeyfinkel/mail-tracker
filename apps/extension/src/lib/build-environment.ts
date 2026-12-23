type BuildEnvironment = { WXT_APP_LABEL?: string | undefined; WXT_APP_ORIGIN?: string | undefined };

const PRODUCTION_ORIGIN = 'https://mailinkling.com';

/** The web app this build talks to. Set WXT_APP_ORIGIN when building for production. */
export function getAppOrigin(environment: BuildEnvironment) {
  return environment.WXT_APP_ORIGIN ?? 'https://inkling.dev.mailinkling.com';
}

/** Shown on the icon of every build that does not talk to production. Set WXT_APP_LABEL to use another label. */
export function getAppLabel(environment: BuildEnvironment) {
  return environment.WXT_APP_LABEL ?? (getAppOrigin(environment) === PRODUCTION_ORIGIN ? undefined : 'DEV');
}
