import type { getConfig } from '../config';

import type { Database } from '../db/client';

import { EXTENSION_AUTHORIZE_PATH } from '../extension/authorize';

import { saveMailbox } from '../mailboxes/save';

import { LOGIN_COOKIE, SESSION_COOKIE, expireCookie, readCookie, serializeCookie } from './cookies';

import { type GoogleGrant, finishGoogleLogin, parseLoginAttempt, startGoogleLogin } from './google';

import { signInOwner } from './owner';

import { SESSION_LIFETIME_SECONDS, createSession, findSession, isTrustedWrite, revokeSession } from './session';

type AuthContext = {
  config: ReturnType<typeof getConfig>;
  database: Database;
  encryptionKey?: string | undefined;
  fetcher?: typeof fetch;
  onMailboxConnected?: (mailboxId: string) => void;
};

const LOGIN_LIFETIME_SECONDS = 600;

function redirectTo(location: string | URL, cookies: string[] = []) {
  const headers = new Headers({ 'Cache-Control': 'no-store', Location: location.toString() });

  for (const cookie of cookies) {
    headers.append('Set-Cookie', cookie);
  }

  return new Response(null, { status: 303, headers });
}

function getRedirectUri({ config }: AuthContext) {
  return `${config.APP_ORIGIN}/api/oauth/google/callback`;
}

/** Only the extension flow may resume after login, which keeps the login route from redirecting anywhere else. */
function readReturnTo(request: Request) {
  const returnTo = new URL(request.url).searchParams.get('returnTo');

  return returnTo?.startsWith(`${EXTENSION_AUTHORIZE_PATH}?`) ? returnTo : undefined;
}

export async function handleLogin(request: Request, context: AuthContext) {
  const { attempt, url } = await startGoogleLogin({
    clientId: context.config.GOOGLE_CLIENT_ID,
    redirectUri: getRedirectUri(context),
  });

  return redirectTo(url, [
    serializeCookie(LOGIN_COOKIE, JSON.stringify({ ...attempt, returnTo: readReturnTo(request) }), LOGIN_LIFETIME_SECONDS),
  ]);
}

/** Starts connecting a mailbox. The Google account may differ from the one the owner signs in with. */
export async function handleMailboxAuthorize(request: Request, context: AuthContext) {
  const session = await findSession(context.database, request);

  if (session?.client !== 'web' || !isTrustedWrite(request, context.config.APP_ORIGIN)) {
    return new Response('Forbidden', { status: 403 });
  }

  const { attempt, url } = await startGoogleLogin(
    { clientId: context.config.GOOGLE_CLIENT_ID, redirectUri: getRedirectUri(context) },
    'mailbox',
  );

  return redirectTo(url, [serializeCookie(LOGIN_COOKIE, JSON.stringify(attempt), LOGIN_LIFETIME_SECONDS)]);
}

async function finishMailbox(request: Request, grant: GoogleGrant, { config, database, encryptionKey, onMailboxConnected }: AuthContext) {
  const session = await findSession(database, request);

  function finish(result: 'connected' | 'failed' | 'permission') {
    return redirectTo(`${config.APP_ORIGIN}/dashboard/settings?mailbox=${result}`, [expireCookie(LOGIN_COOKIE)]);
  }

  if (session?.client !== 'web') {
    return redirectTo(`${config.APP_ORIGIN}/`, [expireCookie(LOGIN_COOKIE)]);
  }

  if (!grant.canReadGmail) {
    return finish('permission');
  }

  if (!grant.refreshToken || !encryptionKey) {
    console.error('Connecting a mailbox failed', grant.refreshToken ? 'TOKEN_ENCRYPTION_KEY is not set' : 'Google sent no refresh token');

    return finish('failed');
  }

  const mailboxId = await saveMailbox(database, {
    encryptionKey,
    identity: grant.identity,
    ownerId: session.ownerId,
    refreshToken: grant.refreshToken,
  });

  onMailboxConnected?.(mailboxId);

  return finish('connected');
}

export async function handleLoginCallback(request: Request, context: AuthContext) {
  const { config, database, fetcher } = context;
  const parameters = new URL(request.url).searchParams;
  const attempt = parseLoginAttempt(readCookie(request, LOGIN_COOKIE));
  const code = parameters.get('code');

  function fail(reason: 'login-failed' | 'not-owner') {
    if (attempt?.purpose === 'mailbox') {
      return redirectTo(`${config.APP_ORIGIN}/dashboard/settings?mailbox=failed`, [expireCookie(LOGIN_COOKIE)]);
    }

    return redirectTo(`${config.APP_ORIGIN}/?error=${reason}`, [expireCookie(LOGIN_COOKIE)]);
  }

  if (!attempt || !code || parameters.get('state') !== attempt.state) {
    return fail('login-failed');
  }

  try {
    const grant = await finishGoogleLogin(
      { clientId: config.GOOGLE_CLIENT_ID, clientSecret: config.GOOGLE_CLIENT_SECRET, redirectUri: getRedirectUri(context) },
      { attempt, code },
      fetcher,
    );

    if (attempt.purpose === 'mailbox') {
      return await finishMailbox(request, grant, context);
    }

    const ownerId = await signInOwner(database, grant.identity, config.OWNER_EMAIL);

    if (!ownerId) {
      return fail('not-owner');
    }

    // Replace any session already in this browser instead of leaving it valid.
    await revokeSession(database, request);

    const token = await createSession(database, ownerId, 'web');

    return redirectTo(`${config.APP_ORIGIN}${attempt.returnTo ?? '/dashboard'}`, [
      serializeCookie(SESSION_COOKIE, token, SESSION_LIFETIME_SECONDS),
      expireCookie(LOGIN_COOKIE),
    ]);
  } catch (error) {
    console.error('Google login failed', error instanceof Error ? error.message : 'unknown error');

    return fail('login-failed');
  }
}

export async function handleLogout(request: Request, { config, database }: AuthContext) {
  if (!isTrustedWrite(request, config.APP_ORIGIN)) {
    return new Response('Forbidden', { status: 403 });
  }

  await revokeSession(database, request);

  return redirectTo(`${config.APP_ORIGIN}/`, [expireCookie(SESSION_COOKIE)]);
}
