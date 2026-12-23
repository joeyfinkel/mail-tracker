import type { getConfig } from '../config';

import type { Database } from '../db/client';

import { EXTENSION_AUTHORIZE_PATH } from '../extension/authorize';

import { LOGIN_COOKIE, SESSION_COOKIE, expireCookie, readCookie, serializeCookie } from './cookies';

import { finishGoogleLogin, parseLoginAttempt, startGoogleLogin } from './google';

import { signInOwner } from './owner';

import { SESSION_LIFETIME_SECONDS, createSession, isTrustedWrite, revokeSession } from './session';

type AuthContext = {
  config: ReturnType<typeof getConfig>;
  database: Database;
  fetcher?: typeof fetch;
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

export async function handleLoginCallback(request: Request, context: AuthContext) {
  const { config, database, fetcher } = context;
  const parameters = new URL(request.url).searchParams;
  const attempt = parseLoginAttempt(readCookie(request, LOGIN_COOKIE));
  const code = parameters.get('code');

  function fail(reason: 'login-failed' | 'not-owner') {
    return redirectTo(`${config.APP_ORIGIN}/?error=${reason}`, [expireCookie(LOGIN_COOKIE)]);
  }

  if (!attempt || !code || parameters.get('state') !== attempt.state) {
    return fail('login-failed');
  }

  try {
    const identity = await finishGoogleLogin(
      { clientId: config.GOOGLE_CLIENT_ID, clientSecret: config.GOOGLE_CLIENT_SECRET, redirectUri: getRedirectUri(context) },
      { attempt, code },
      fetcher,
    );
    const ownerId = await signInOwner(database, identity, config.OWNER_EMAIL);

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
