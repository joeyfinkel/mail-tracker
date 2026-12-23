import { expect, test } from 'vitest';

import { getAppLabel } from './build-environment';

test.each([
  ['a local build', {}, 'DEV'],
  ['a production build', { WXT_APP_ORIGIN: 'https://mailinkling.com' }, undefined],
  ['a chosen label', { WXT_APP_LABEL: 'BETA', WXT_APP_ORIGIN: 'https://mailinkling.com' }, 'BETA'],
])('labels %s', (_case, environment, expected) => {
  expect(getAppLabel(environment)).toBe(expected);
});
