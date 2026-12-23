import { beforeEach, describe, expect, test, vi } from 'vitest';

import { handleExtensionRequest } from './background';

import type { ExtensionRequest } from './messages';

const stored = new Map<string, unknown>();
const launchWebAuthFlow = vi.fn();
const fetcher = vi.fn<typeof fetch>();
const connection = { accessToken: 'token', accountEmail: 'owner@example.com' };
const createRequest: ExtensionRequest = { type: 'create-tracker', recipientEmails: ['maya@example.com'] };

beforeEach(() => {
  stored.clear();
  vi.resetAllMocks();
  vi.stubGlobal('fetch', fetcher);
  vi.stubGlobal('browser', {
    identity: { getRedirectURL: () => 'https://abc.chromiumapp.org/', launchWebAuthFlow },
    storage: {
      local: {
        get: async (key: string) => ({ [key]: stored.get(key) }),
        remove: async (key: string) => stored.delete(key),
        set: async (values: object) => Object.entries(values).forEach(([key, value]) => stored.set(key, value)),
      },
    },
  });
});

describe('background requests', () => {
  test('connects and never exposes the access token to the page', async () => {
    launchWebAuthFlow.mockImplementation(async ({ url }: { url: string }) => {
      const state = new URL(url).searchParams.get('state');

      return `https://abc.chromiumapp.org/#access_token=token&email=owner%40example.com&state=${state}`;
    });

    const response = await handleExtensionRequest({ type: 'connect' });

    expect(response).toEqual({ ok: true, session: { accountEmail: 'owner@example.com' } });
    expect(stored.get('session')).toEqual(connection);
    expect(await handleExtensionRequest({ type: 'get-session' })).toEqual(response);
  });

  test('explains a sign-in window that was closed', async () => {
    launchWebAuthFlow.mockRejectedValue(new Error('User closed the window'));

    expect(await handleExtensionRequest({ type: 'connect' })).toMatchObject({ ok: false });
    expect(stored.has('session')).toBe(false);
  });

  test('creates a tracker with the stored session', async () => {
    stored.set('session', connection);
    fetcher.mockResolvedValue(Response.json({ links: [], pixelUrl: 'https://mail.example.com/t/a/pixel.gif', trackerId: '1' }));

    expect(await handleExtensionRequest(createRequest)).toEqual({
      ok: true,
      tracker: { links: [], pixelUrl: 'https://mail.example.com/t/a/pixel.gif', trackerId: '1' },
    });
    expect(fetcher.mock.calls[0]?.[1]?.headers).toMatchObject({ Authorization: 'Bearer token' });
  });

  test('reads a conversation, and nothing without a session', async () => {
    const request: ExtensionRequest = { type: 'get-conversation', account: 'me@example.com', threadId: '18c2f' };

    expect(await handleExtensionRequest(request)).toEqual({ ok: true, conversation: null });
    expect(fetcher).not.toHaveBeenCalled();

    stored.set('session', connection);
    fetcher.mockResolvedValue(Response.json({ engagement: null, waiting: null }));

    expect(await handleExtensionRequest(request)).toEqual({ ok: true, conversation: { engagement: null, waiting: null } });
    expect(String(fetcher.mock.calls[0]?.[0])).toContain('/api/conversations?account=me%40example.com&threadId=18c2f');
  });

  test('forgets a session the server no longer accepts', async () => {
    stored.set('session', connection);
    fetcher.mockResolvedValue(new Response(null, { status: 401 }));

    expect(await handleExtensionRequest(createRequest)).toMatchObject({ ok: false });
    expect(stored.has('session')).toBe(false);
  });

  test('disconnects even when the server is unreachable', async () => {
    stored.set('session', connection);
    fetcher.mockRejectedValue(new TypeError('Failed to fetch'));

    expect(await handleExtensionRequest({ type: 'disconnect' })).toEqual({ ok: true, session: null });
    expect(stored.has('session')).toBe(false);
  });
});
