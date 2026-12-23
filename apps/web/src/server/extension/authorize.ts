import { createSession, findSession } from '../auth/session';

import type { getConfig } from '../config';

import type { Database } from '../db/client';

export const EXTENSION_AUTHORIZE_PATH = '/api/extension/authorize';

/** Gives an allowed browser extension its own session, sending the owner through Google first when they are signed out. */
export async function handleExtensionAuthorize(request: Request, database: Database, config: ReturnType<typeof getConfig>) {
  const { search, searchParams } = new URL(request.url);
  const redirectUri = searchParams.get('redirect_uri') ?? '';
  const state = searchParams.get('state');
  const redirectOrigin = URL.canParse(redirectUri) ? new URL(redirectUri).origin : null;

  if (!redirectOrigin || !state || !config.EXTENSION_REDIRECT_ORIGINS.includes(redirectOrigin)) {
    return new Response(`This extension is not allowed. Add ${redirectOrigin ?? 'its redirect origin'} to EXTENSION_REDIRECT_ORIGINS.`, {
      status: 403,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const headers = new Headers({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  const session = await findSession(database, request);

  if (session?.client !== 'web') {
    const login = new URL('/api/auth/google', config.APP_ORIGIN);

    login.searchParams.set('returnTo', `${EXTENSION_AUTHORIZE_PATH}${search}`);
    headers.set('Location', login.toString());

    return new Response(null, { status: 303, headers });
  }

  const target = new URL(redirectUri);

  // A fragment stays in the browser, so the token never reaches the server behind the redirect origin.
  target.hash = new URLSearchParams({
    access_token: await createSession(database, session.ownerId, 'extension'),
    email: session.email,
    state,
  }).toString();
  headers.set('Location', target.toString());

  return new Response(null, { status: 303, headers });
}
