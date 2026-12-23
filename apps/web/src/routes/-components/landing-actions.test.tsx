import { render } from '@testing-library/react';
import { createAgent } from '@ui-sdk/react/agent';
import { afterEach, expect, test, vi } from 'vitest';

import { LandingActions } from './landing-actions';

const agent = createAgent();

afterEach(() => {
  vi.unstubAllEnvs();
});

function readLabels() {
  return agent
    .snapshot()
    .filter((entry) => !entry.offPage && entry.component !== 'more')
    .map((entry) => entry.label);
}

test('exposes the landing page actions to agents', () => {
  vi.stubEnv('VITE_CHROME_EXTENSION_URL', 'https://example.com/extension');
  render(<LandingActions />);

  expect(readLabels()).toContain('Continue with Google');
  expect(readLabels()).toContain('Get the browser extension');
});

test('does not offer the extension before it can be downloaded', () => {
  render(<LandingActions />);

  expect(readLabels()).toEqual(['Continue with Google']);
});
