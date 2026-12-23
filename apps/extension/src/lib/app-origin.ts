import { getAppLabel, getAppOrigin } from './build-environment';

const environment = {
  WXT_APP_LABEL: import.meta.env.WXT_APP_LABEL,
  WXT_APP_ORIGIN: import.meta.env.WXT_APP_ORIGIN,
};

export const appOrigin = getAppOrigin(environment);
export const appLabel = getAppLabel(environment);
