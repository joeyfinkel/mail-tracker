// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import { createTestDatabase } from '../../test/database';

import type { Database } from '../db/client';

import { mailboxes, owners, sessions } from '../db/schema';

import { GMAIL_SCOPE } from './google';

import { handleLogin, handleLoginCallback, handleLogout, handleMailboxAuthorize } from './handlers';

import { SESSION_LIFETIME_SECONDS, createSession, findSession } from './session';

const config = {
  APP_ORIGIN: 'https://mail.example.com',
  EXTENSION_REDIRECT_ORIGINS: [],
  GOOGLE_CLIENT_ID: 'client-id',
  GOOGLE_CLIENT_SECRET: 'client-secret',
  OWNER_EMAIL: 'owner@example.com',
};

let database: Database;
let dispose: () => Promise<void>;

beforeAll(async () => {
  ({ database, dispose } = await createTestDatabase());
}, 30_000);

afterAll(() => dispose());

beforeEach(async () => {
  await database.delete(owners);
});

function readSetCookie(response: Response, name: string) {
  const header = response.headers.getSetCookie().find((cookie) => cookie.startsWith(`${name}=`));

  return header?.split(';')[0] ?? '';
}

async function logIn(claims: Record<string, unknown> = {}, changes: { returnTo?: string; state?: string } = {}) {
  const loginUrl = new URL('/api/auth/google', config.APP_ORIGIN);

  if (changes.returnTo) {
    loginUrl.searchParams.set('returnTo', changes.returnTo);
  }

  const login = await handleLogin(new Request(loginUrl), { config, database });
  const authorization = new URL(login.headers.get('location') ?? '');
  const payload = {
    aud: config.GOOGLE_CLIENT_ID,
    email: config.OWNER_EMAIL,
    email_verified: true,
    exp: Date.now() / 1000 + 600,
    iss: 'https://accounts.google.com',
    name: 'Zoë Owner',
    nonce: authorization.searchParams.get('nonce'),
    sub: 'google-1',
    ...claims,
  };
  const idToken = `header.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.signature`;
  const fetcher = vi.fn<typeof fetch>(async () => Response.json({ id_token: idToken }));
  const callback = new URL('/api/oauth/google/callback', config.APP_ORIGIN);

  callback.searchParams.set('code', 'code');
  callback.searchParams.set('state', changes.state ?? authorization.searchParams.get('state') ?? '');

  const request = new Request(callback, { headers: { cookie: readSetCookie(login, '__Host-login') } });

  return { fetcher, response: await handleLoginCallback(request, { config, database, fetcher }) };
}

function requestWithCookie(cookie: string, init: RequestInit = {}) {
  return new Request(config.APP_ORIGIN, { ...init, headers: { cookie, ...init.headers } });
}

describe('Google login', () => {
  test('creates the owner and a working session', async () => {
    const { response } = await logIn();
    const session = await findSession(database, requestWithCookie(readSetCookie(response, '__Host-session')));

    expect(response.headers.get('location')).toBe('https://mail.example.com/dashboard');
    expect(session).toMatchObject({ client: 'web', email: 'owner@example.com', name: 'Zoë Owner' });
  });

  test('stores only a hash of the session token', async () => {
    const { response } = await logIn();
    const token = readSetCookie(response, '__Host-session').split('=')[1];
    const [stored] = await database.select().from(sessions);

    expect(token).toBeTruthy();
    expect(stored?.tokenHash).not.toBe(token);
  });

  test.each([
    ['another email', { email: 'stranger@example.com' }],
    ['an unverified email', { email_verified: false }],
  ])('rejects %s', async (_case, claims) => {
    const { response } = await logIn(claims);

    expect(response.headers.get('location')).toBe('https://mail.example.com/?error=not-owner');
    expect(await database.select().from(owners)).toHaveLength(0);
  });

  test('rejects a different Google account that reuses the owner email', async () => {
    await logIn();

    const { response } = await logIn({ sub: 'google-2' });

    expect(response.headers.get('location')).toContain('error=not-owner');
  });

  test.each([
    ['audience', { aud: 'other-client' }],
    ['nonce', { nonce: 'other-nonce' }],
    ['expiry', { exp: 1 }],
    ['issuer', { iss: 'https://evil.example.com' }],
  ])('rejects an identity with the wrong %s', async (_case, claims) => {
    const { response } = await logIn(claims);

    expect(response.headers.get('location')).toContain('error=login-failed');
  });

  test('rejects a mismatched state before contacting Google', async () => {
    const { fetcher, response } = await logIn({}, { state: 'forged' });

    expect(response.headers.get('location')).toContain('error=login-failed');
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe('returning after login', () => {
  test.each([
    ['/api/extension/authorize?state=1', 'https://mail.example.com/api/extension/authorize?state=1'],
    ['https://evil.example.com/', 'https://mail.example.com/dashboard'],
    ['.evil.example.com/', 'https://mail.example.com/dashboard'],
  ])('%s leads to %s', async (returnTo, expected) => {
    const { response } = await logIn({}, { returnTo });

    expect(response.headers.get('location')).toBe(expected);
  });
});

describe('sessions', () => {
  test('expire', async () => {
    await logIn();

    const issuedAt = new Date(Date.now() - (SESSION_LIFETIME_SECONDS + 1) * 1000);
    const token = await createSession(database, 'owner', 'web', issuedAt);

    expect(await findSession(database, requestWithCookie(`__Host-session=${token}`))).toBeNull();
  });

  test('do not accept an extension token as a cookie', async () => {
    await logIn();

    const token = await createSession(database, 'owner', 'extension');
    const bearer = new Request(config.APP_ORIGIN, { headers: { authorization: `Bearer ${token}` } });

    expect(await findSession(database, requestWithCookie(`__Host-session=${token}`))).toBeNull();
    expect(await findSession(database, bearer)).toMatchObject({ client: 'extension' });
  });
});

describe('logout', () => {
  test('revokes the session', async () => {
    const { response } = await logIn();
    const cookie = readSetCookie(response, '__Host-session');

    await handleLogout(requestWithCookie(cookie, { method: 'POST', headers: { origin: config.APP_ORIGIN } }), { config, database });

    expect(await findSession(database, requestWithCookie(cookie))).toBeNull();
  });

  test('refuses a request from another site', async () => {
    const { response } = await logIn();
    const cookie = readSetCookie(response, '__Host-session');
    const logout = await handleLogout(requestWithCookie(cookie, { method: 'POST', headers: { origin: 'https://evil.example.com' } }), {
      config,
      database,
    });

    expect(logout.status).toBe(403);
    expect(await findSession(database, requestWithCookie(cookie))).not.toBeNull();
  });
});

describe('connecting a mailbox', () => {
  const encryptionKey = Buffer.alloc(32, 7).toString('base64');

  async function connectMailbox(tokens: Record<string, unknown>, { hasSession = true } = {}) {
    const sessionCookie = readSetCookie((await logIn()).response, '__Host-session');
    const start = await handleMailboxAuthorize(
      requestWithCookie(sessionCookie, { method: 'POST', headers: { origin: config.APP_ORIGIN } }),
      { config, database },
    );
    const authorization = new URL(start.headers.get('location') ?? '');
    const payload = {
      aud: config.GOOGLE_CLIENT_ID,
      email: 'second@example.com',
      email_verified: true,
      exp: Date.now() / 1000 + 600,
      iss: 'https://accounts.google.com',
      nonce: authorization.searchParams.get('nonce'),
      sub: 'google-2',
    };
    const idToken = `header.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.signature`;
    const callback = new URL('/api/oauth/google/callback', config.APP_ORIGIN);

    callback.searchParams.set('code', 'code');
    callback.searchParams.set('state', authorization.searchParams.get('state') ?? '');

    const cookie = [readSetCookie(start, '__Host-login'), ...(hasSession ? [sessionCookie] : [])].join('; ');
    const onMailboxConnected = vi.fn();
    const response = await handleLoginCallback(new Request(callback, { headers: { cookie } }), {
      config,
      database,
      encryptionKey,
      fetcher: async () => Response.json({ id_token: idToken, ...tokens }),
      onMailboxConnected,
    });

    return { authorization, onMailboxConnected, response };
  }

  test('saves another Google account without changing who is signed in', async () => {
    const { authorization, onMailboxConnected, response } = await connectMailbox({
      refresh_token: 'refresh',
      scope: `openid ${GMAIL_SCOPE}`,
    });
    const [mailbox] = await database.select().from(mailboxes);

    expect(authorization.searchParams.get('access_type')).toBe('offline');
    expect(authorization.searchParams.get('scope')).toContain(GMAIL_SCOPE);
    expect(response.headers.get('location')).toBe('https://mail.example.com/dashboard/settings?mailbox=connected');
    expect(readSetCookie(response, '__Host-session')).toBe('');
    expect(mailbox).toMatchObject({ email: 'second@example.com', ownerId: 'owner', status: 'importing' });
    expect(mailbox?.encryptedRefreshToken).not.toContain('refresh');
    expect(onMailboxConnected).toHaveBeenCalledWith(mailbox?.id);
  });

  test.each([
    ['the Gmail permission was not granted', { refresh_token: 'refresh', scope: 'openid' }, {}, '/dashboard/settings?mailbox=permission'],
    ['Google sent no refresh token', { scope: GMAIL_SCOPE }, {}, '/dashboard/settings?mailbox=failed'],
    ['the session has ended', { refresh_token: 'refresh', scope: GMAIL_SCOPE }, { hasSession: false }, '/'],
  ])('saves nothing when %s', async (_case, tokens, options, path) => {
    const { response } = await connectMailbox(tokens, options);

    expect(response.headers.get('location')).toBe(`${config.APP_ORIGIN}${path}`);
    expect(await database.select().from(mailboxes)).toHaveLength(0);
  });

  test('needs a session and a request from this site', async () => {
    const cookie = readSetCookie((await logIn()).response, '__Host-session');
    const foreign = requestWithCookie(cookie, { method: 'POST', headers: { origin: 'https://evil.example.com' } });
    const anonymous = new Request(config.APP_ORIGIN, { method: 'POST', headers: { origin: config.APP_ORIGIN } });

    expect((await handleMailboxAuthorize(foreign, { config, database })).status).toBe(403);
    expect((await handleMailboxAuthorize(anonymous, { config, database })).status).toBe(403);
  });
});
