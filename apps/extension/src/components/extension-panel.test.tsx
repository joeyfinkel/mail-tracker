import { fireEvent, render, screen } from '@testing-library/react';
import { createAgent } from '@ui-sdk/react/agent';
import { beforeEach, expect, test, vi } from 'vitest';

import { ExtensionQueryProvider } from '@/src/providers/query';
import { ExtensionPanel } from './extension-panel';

const agent = createAgent();
const { sendExtensionRequest } = vi.hoisted(() => ({
  sendExtensionRequest: vi.fn(),
}));

vi.mock('@/src/lib/runtime', () => ({
  sendExtensionRequest,
}));

beforeEach(() => {
  sendExtensionRequest.mockResolvedValue({
    ok: true,
    session: { accountEmail: 'person@example.com' },
  });
});

test('loads the extension session through Query and exposes its action to agents', async () => {
  render(
    <ExtensionQueryProvider>
      <ExtensionPanel />
    </ExtensionQueryProvider>,
  );

  expect(await screen.findByText('person@example.com')).toBeDefined();
  expect(screen.getByText('Connected')).toBeDefined();
  expect(sendExtensionRequest).toHaveBeenCalledWith({ type: 'get-session' });

  const labels = agent
    .snapshot()
    .filter((entry) => !entry.offPage && entry.component !== 'more')
    .map((entry) => entry.label);

  expect(labels).toContain('Open dashboard');
});

test('connects from the signed-out panel and shows why it failed', async () => {
  sendExtensionRequest.mockImplementation(async ({ type }: { type: string }) =>
    type === 'connect' ? { ok: false, error: 'Connecting did not finish.' } : { ok: true, session: null },
  );
  render(
    <ExtensionQueryProvider>
      <ExtensionPanel />
    </ExtensionQueryProvider>,
  );

  await screen.findByText('Connect your account');
  fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));

  expect((await screen.findByRole('alert')).textContent).toBe('Connecting did not finish.');
  expect(sendExtensionRequest).toHaveBeenCalledWith({ type: 'connect' });
});
