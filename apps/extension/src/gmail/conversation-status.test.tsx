import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import type { Conversation } from '@/src/lib/messages';
import { ExtensionQueryProvider } from '@/src/providers/query';

import { ConversationStatus } from './conversation-status';

const { sendExtensionRequest } = vi.hoisted(() => ({ sendExtensionRequest: vi.fn() }));

vi.mock('@/src/lib/runtime', () => ({ sendExtensionRequest }));

function renderStatus(conversation: Conversation | null) {
  sendExtensionRequest.mockResolvedValue({ ok: true, conversation });

  return render(
    <ExtensionQueryProvider>
      <ConversationStatus account="me@example.com" threadId="18c2f" />
    </ExtensionQueryProvider>,
  );
}

beforeEach(() => {
  sendExtensionRequest.mockReset();
});

afterEach(cleanup);

test('shows opens and who owes a reply, and links to that account', async () => {
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  renderStatus({
    engagement: { clicks: 1, lastActivityAt: hourAgo, opens: 3, trackedCount: 1 },
    waiting: { since: hourAgo, who: 'others' },
  });

  const status = await screen.findByRole('region', { name: 'Inkling' });

  expect(status.textContent).toContain('Opened 3 times, 1 link click · last 1 hr. ago');
  expect(status.textContent).toContain('Waiting for their reply');
  fireEvent.click(screen.getByRole('button', { name: 'Open in Inkling' }));
  expect(sendExtensionRequest).toHaveBeenLastCalledWith({
    type: 'open-dashboard',
    path: '/dashboard/trackers?account=me%40example.com',
  });
});

test('stays out of the way when there is nothing to tell', async () => {
  const { container } = renderStatus({ engagement: null, waiting: null });

  await vi.waitFor(() => expect(sendExtensionRequest).toHaveBeenCalled());
  expect(container.innerHTML).toBe('');
});
