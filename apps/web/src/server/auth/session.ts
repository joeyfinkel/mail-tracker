import { and, eq, gt, lte } from 'drizzle-orm';

import type { Database } from '../db/client';

import { owners, sessions } from '../db/schema';

import { SESSION_COOKIE, readCookie } from './cookies';

import { createToken, hashToken } from './crypto';

export const SESSION_LIFETIME_SECONDS = 60 * 60 * 24 * 30;

type SessionClient = (typeof sessions.$inferSelect)['client'];

export async function createSession(database: Database, ownerId: string, client: SessionClient, now = new Date()) {
  const token = createToken();

  await database.delete(sessions).where(lte(sessions.expiresAt, now));
  await database.insert(sessions).values({
    tokenHash: await hashToken(token),
    ownerId,
    client,
    createdAt: now,
    expiresAt: new Date(now.getTime() + SESSION_LIFETIME_SECONDS * 1000),
  });

  return token;
}

/** Web sessions travel only in the cookie and extension sessions only as a bearer token. */
function readCredential(request: Request): { client: SessionClient; token: string } | null {
  const authorization = request.headers.get('authorization');

  if (authorization) {
    const token = authorization.match(/^Bearer (\S+)$/i)?.[1];

    return token ? { client: 'extension', token } : null;
  }

  const token = readCookie(request, SESSION_COOKIE);

  return token ? { client: 'web', token } : null;
}

export async function findSession(database: Database, request: Request, now = new Date()) {
  const credential = readCredential(request);

  if (!credential) {
    return null;
  }

  const [session] = await database
    .select({
      client: sessions.client,
      email: owners.email,
      name: owners.name,
      ownerId: owners.id,
      tokenHash: sessions.tokenHash,
    })
    .from(sessions)
    .innerJoin(owners, eq(owners.id, sessions.ownerId))
    .where(
      and(eq(sessions.tokenHash, await hashToken(credential.token)), eq(sessions.client, credential.client), gt(sessions.expiresAt, now)),
    );

  return session ?? null;
}

export async function revokeSession(database: Database, request: Request) {
  const session = await findSession(database, request);

  if (session) {
    await database.delete(sessions).where(eq(sessions.tokenHash, session.tokenHash));
  }
}

/** Cookies are sent automatically, so a cookie-authenticated write must prove it came from the app itself. */
export function isTrustedWrite(request: Request, appOrigin: string) {
  return request.headers.has('authorization') || request.headers.get('origin') === appOrigin;
}
