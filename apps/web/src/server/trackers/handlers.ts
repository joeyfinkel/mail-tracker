import { findSession, isTrustedWrite } from '../auth/session';

import type { getConfig } from '../config';

import type { Database } from '../db/client';

import { createTracker, createTrackerSchema } from './create';

import { recordClick, recordOpen } from './record';

const transparentGif = Uint8Array.from(atob('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'), (character) =>
  character.charCodeAt(0),
);

export async function handleCreateTracker(request: Request, database: Database, config: ReturnType<typeof getConfig>) {
  const session = await findSession(database, request);

  if (!session) {
    return Response.json({ error: 'Not signed in' }, { status: 401 });
  }

  if (!isTrustedWrite(request, config.APP_ORIGIN)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  const input = createTrackerSchema.safeParse(await request.json().catch(() => null));

  if (!input.success) {
    const issues = input.error.issues.map((issue) => ({ message: issue.message, path: issue.path.join('.') }));

    return Response.json({ error: 'Invalid tracker', issues }, { status: 400 });
  }

  const tracker = await createTracker(database, { appOrigin: config.APP_ORIGIN, ownerId: session.ownerId, tracker: input.data });

  return Response.json(tracker, { status: 201 });
}

/** Always returns the image, so an unknown token or a failed write never shows a broken picture in someone's email. */
export async function handlePixel(request: Request, database: Database, publicToken: string) {
  try {
    await recordOpen(database, publicToken, request);
  } catch (error) {
    console.error('Recording an open failed', error instanceof Error ? error.message : 'unknown error');
  }

  return new Response(transparentGif, {
    headers: { 'Cache-Control': 'no-store, max-age=0', 'Content-Type': 'image/gif' },
  });
}

export async function handleClick(request: Request, database: Database, publicToken: string) {
  const url = await recordClick(database, publicToken, request);

  if (!url) {
    return new Response('This link is no longer available.', { status: 404 });
  }

  return new Response(null, {
    status: 302,
    headers: { 'Cache-Control': 'no-store', Location: url, 'Referrer-Policy': 'no-referrer' },
  });
}
