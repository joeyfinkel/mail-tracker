import { appOrigin } from './app-origin';

import { createAuthorizationUrl, parseConnection } from './connection';

import type { ExtensionRequest, ExtensionResponse } from './messages';

type StoredSession = NonNullable<ReturnType<typeof parseConnection>>;

async function readStoredSession() {
  const { session } = await browser.storage.local.get<{ session?: StoredSession }>('session');

  return session ?? null;
}

function createAuthorizationHeader(session: StoredSession) {
  return { Authorization: `Bearer ${session.accessToken}` };
}

async function connect(): Promise<ExtensionResponse> {
  const state = crypto.randomUUID();
  const url = createAuthorizationUrl(appOrigin, browser.identity.getRedirectURL(), state);
  const session = parseConnection(await browser.identity.launchWebAuthFlow({ interactive: true, url }), state);

  if (!session) {
    return { ok: false, error: 'Connecting did not finish. Please try again.' };
  }

  await browser.storage.local.set({ session });

  return { ok: true, session: { accountEmail: session.accountEmail } };
}

async function disconnect(): Promise<ExtensionResponse> {
  const session = await readStoredSession();

  await browser.storage.local.remove('session');

  if (session) {
    // The local session is already gone, so an unreachable server must not block signing out.
    await fetch(new URL('/api/auth/logout', appOrigin), {
      method: 'POST',
      headers: createAuthorizationHeader(session),
      credentials: 'omit',
      redirect: 'manual',
    }).catch(() => undefined);
  }

  return { ok: true, session: null };
}

async function createTracker(request: Extract<ExtensionRequest, { type: 'create-tracker' }>): Promise<ExtensionResponse> {
  const session = await readStoredSession();

  if (!session) {
    return { ok: false, error: 'Connect your Google account before creating a tracker.' };
  }

  const response = await fetch(new URL('/api/trackers', appOrigin), {
    method: 'POST',
    headers: { ...createAuthorizationHeader(session), 'Content-Type': 'application/json' },
    credentials: 'omit',
    body: JSON.stringify({ recipientEmails: request.recipientEmails, senderEmail: request.senderEmail, subject: request.subject }),
  });

  if (response.status === 401) {
    await browser.storage.local.remove('session');

    return { ok: false, error: 'Your connection expired. Open the extension and connect again.' };
  }

  if (!response.ok) {
    return { ok: false, error: 'The tracker could not be created. Check the recipients and try again.' };
  }

  const { pixelUrl, trackerId } = (await response.json()) as { pixelUrl: string; trackerId: string };

  return { ok: true, tracker: { pixelUrl, trackerId } };
}

async function getSession(): Promise<ExtensionResponse> {
  const session = await readStoredSession();

  // Only the email leaves the background worker. The access token stays here.
  return { ok: true, session: session && { accountEmail: session.accountEmail } };
}

async function openDashboard(): Promise<ExtensionResponse> {
  await browser.tabs.create({ url: `${appOrigin}/dashboard` });

  return { ok: true };
}

export async function handleExtensionRequest(request: ExtensionRequest): Promise<ExtensionResponse> {
  try {
    switch (request.type) {
      case 'connect':
        return await connect();
      case 'create-tracker':
        return await createTracker(request);
      case 'disconnect':
        return await disconnect();
      case 'get-session':
        return await getSession();
      case 'open-dashboard':
        return await openDashboard();
    }
  } catch {
    // The browser also rejects when the owner closes the sign-in window.
    return {
      ok: false,
      error: request.type === 'connect' ? 'Connecting did not finish. Please try again.' : 'Inkling could not be reached.',
    };
  }
}
