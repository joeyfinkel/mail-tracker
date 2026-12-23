// @vitest-environment node
import { eq } from 'drizzle-orm';

import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { createTestDatabase } from '../../test/database';

import { readAccounts } from '../accounts';

import { createSession, findSession } from '../auth/session';

import type { Database } from '../db/client';

import { owners, trackerEvents, trackerLinks, trackers } from '../db/schema';

import { handleExtensionAuthorize } from '../extension/authorize';

import { createTracker } from './create';

import { deleteTracker } from './delete';

import { handleClick, handleCreateTracker, handlePixel } from './handlers';

import { readActivity, readOverview, readTrackers, readUnopened } from './read';

import { recordClick, recordOpen } from './record';

const DAY_MS = 24 * 60 * 60 * 1000;
const appOrigin = 'https://mail.example.com';
const extensionOrigin = 'https://abc.chromiumapp.org';
const config = {
  APP_ORIGIN: appOrigin,
  EXTENSION_REDIRECT_ORIGINS: [extensionOrigin],
  GOOGLE_CLIENT_ID: 'client-id',
  GOOGLE_CLIENT_SECRET: 'client-secret',
  OWNER_EMAIL: 'owner@example.com',
};
const recipientVisit = new Request(appOrigin, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh) Chrome/140.0' } });

let database: Database;
let dispose: () => Promise<void>;

beforeAll(async () => {
  ({ database, dispose } = await createTestDatabase());
}, 30_000);

afterAll(() => dispose());

beforeEach(async () => {
  await database.delete(owners);
  await database.insert(owners).values([
    { id: 'owner', googleSubject: '1', email: 'owner@example.com', createdAt: new Date() },
    { id: 'other', googleSubject: '2', email: 'other@example.com', createdAt: new Date() },
  ]);
});

function readToken(url: string) {
  return new URL(url).pathname.split('/')[2] ?? '';
}

function addTracker({
  createdAt = new Date(Date.now() - DAY_MS),
  links = [] as string[],
  ownerId = 'owner',
  senderEmail = 'me@example.com',
  subject = 'Hello',
} = {}) {
  return createTracker(database, {
    appOrigin,
    now: createdAt,
    ownerId,
    tracker: { links, recipientEmails: ['maya@example.com'], senderEmail, subject },
  });
}

async function postTracker(body: unknown, headers: Record<string, string> = {}) {
  const request = new Request(`${appOrigin}/api/trackers`, { method: 'POST', body: JSON.stringify(body), headers });

  return handleCreateTracker(request, database, config);
}

describe('creating a tracker', () => {
  test('lets the extension create one and returns its public URLs', async () => {
    const token = await createSession(database, 'owner', 'extension');
    const response = await postTracker(
      { recipientEmails: ['Maya@Example.com'], senderEmail: 'Me@Example.com', subject: 'Hi', links: ['https://example.com/a?b=1'] },
      { authorization: `Bearer ${token}` },
    );
    const body = (await response.json()) as { links: Array<{ trackedUrl: string }>; pixelUrl: string };

    expect(response.status).toBe(201);
    expect(body.pixelUrl).toMatch(/^https:\/\/mail\.example\.com\/t\/[\w-]{43}\/pixel\.gif$/);
    expect(body.links[0]?.trackedUrl).toMatch(/^https:\/\/mail\.example\.com\/t\/[\w-]{43}\/click$/);
    expect(await database.select().from(trackers)).toMatchObject([
      { recipientEmails: ['maya@example.com'], senderEmail: 'me@example.com', subject: 'Hi' },
    ]);
  });

  test('requires a session', async () => {
    expect((await postTracker({ recipientEmails: ['maya@example.com'] })).status).toBe(401);
  });

  test('refuses a cookie-authenticated request from another site', async () => {
    const token = await createSession(database, 'owner', 'web');
    const headers = { cookie: `__Host-session=${token}`, origin: 'https://evil.example.com' };

    expect((await postTracker({ recipientEmails: ['maya@example.com'] }, headers)).status).toBe(403);
  });

  test.each([
    ['no recipients', { recipientEmails: [] }],
    ['a script link', { recipientEmails: ['maya@example.com'], links: ['javascript:alert(1)'] }],
    ['a body that is not an object', null],
  ])('rejects %s', async (_case, body) => {
    const token = await createSession(database, 'owner', 'extension');

    expect((await postTracker(body, { authorization: `Bearer ${token}` })).status).toBe(400);
  });
});

describe('recording visits', () => {
  test('serves the image and records an open', async () => {
    const { pixelUrl } = await addTracker();
    const response = await handlePixel(recipientVisit, database, readToken(pixelUrl));

    expect(response.headers.get('content-type')).toBe('image/gif');
    expect(response.headers.get('cache-control')).toContain('no-store');
    expect(await database.select().from(trackerEvents)).toMatchObject([{ classification: 'counted', type: 'open' }]);
  });

  test('serves the image for an unknown token without recording anything', async () => {
    expect((await handlePixel(recipientVisit, database, 'unknown')).status).toBe(200);
    expect(await database.select().from(trackerEvents)).toHaveLength(0);
  });

  test('redirects a click only to the stored address', async () => {
    const { links } = await addTracker({ links: ['https://example.com/doc'] });
    const response = await handleClick(recipientVisit, database, readToken(links[0]?.trackedUrl ?? ''));

    expect(response.headers.get('location')).toBe('https://example.com/doc');
    expect((await handleClick(recipientVisit, database, 'unknown')).status).toBe(404);
  });

  test('counts a burst of opens once and a later open again', async () => {
    const { pixelUrl } = await addTracker();
    const start = Date.now();

    for (const delay of [0, 5_000, 60_000]) {
      await recordOpen(database, readToken(pixelUrl), recipientVisit, new Date(start + delay));
    }

    const { items } = await readActivity(database, { ownerId: 'owner' }, null);

    expect(items.map((event) => event.classification)).toEqual(['counted', 'duplicate', 'counted']);
  });
});

describe('reading engagement', () => {
  test('summarizes counted engagement for this owner only', async () => {
    const now = new Date();
    const createdAt = new Date(now.getTime() - DAY_MS);
    const opened = await addTracker({ createdAt });
    const clicked = await addTracker({ createdAt, links: ['https://example.com'] });
    const scanned = await addTracker({ createdAt: new Date(now.getTime() - 5 * DAY_MS), subject: 'Quiet' });
    const scanner = new Request(appOrigin, { headers: { 'user-agent': 'curl/8' } });

    await addTracker({ createdAt: new Date(now.getTime() - 40 * DAY_MS), subject: 'Old' });
    await addTracker({ ownerId: 'other' });
    await recordOpen(database, readToken(opened.pixelUrl), recipientVisit, new Date(createdAt.getTime() + 60_000));
    await recordClick(database, readToken(clicked.links[0]?.trackedUrl ?? ''), recipientVisit, new Date(createdAt.getTime() + 180_000));
    await recordOpen(database, readToken(scanned.pixelUrl), scanner, now);

    const overview = await readOverview(database, { ownerId: 'owner' }, now);

    expect(overview).toMatchObject({ medianFirstOpenMs: 120_000, trackedCount: 3 });
    expect(overview.openRate).toBeCloseTo(2 / 3);
    expect(overview.clickRate).toBeCloseTo(1 / 3);
    expect(overview.recentEvents).toHaveLength(2);
    expect(await readUnopened(database, { ownerId: 'owner' }, now)).toMatchObject([{ subject: 'Quiet', threadId: null }]);
  });

  test('can be limited to the account an email was sent from', async () => {
    const work = await addTracker({ senderEmail: 'work@example.com', subject: 'Work' });
    const personal = await addTracker({ subject: 'Personal' });

    await addTracker({ ownerId: 'other', senderEmail: 'work@example.com' });
    await recordOpen(database, readToken(work.pixelUrl), recipientVisit);
    await recordOpen(database, readToken(personal.pixelUrl), recipientVisit);

    const scope = { account: 'work@example.com', ownerId: 'owner' };
    const everything = await readOverview(database, { ownerId: 'owner' });

    expect((await readTrackers(database, scope, null)).items).toMatchObject([{ senderEmail: 'work@example.com', subject: 'Work' }]);
    expect((await readActivity(database, scope, null)).items).toMatchObject([{ senderEmail: 'work@example.com', subject: 'Work' }]);
    expect(await readOverview(database, scope)).toMatchObject({ openRate: 1, recentEvents: [{ subject: 'Work' }], trackedCount: 1 });
    expect(everything.trackedCount).toBe(2);
    expect(everything.accounts.map((account) => account.email).sort()).toEqual(['me@example.com', 'work@example.com']);
    expect(await readAccounts(database, 'owner')).toEqual(['me@example.com', 'work@example.com']);
  });

  test('reports no rates before anything is tracked', async () => {
    expect(await readOverview(database, { ownerId: 'owner' })).toMatchObject({
      clickRate: null,
      medianFirstOpenMs: null,
      openRate: null,
      trackedCount: 0,
    });
  });

  test('pages through every tracker once, even when they share a timestamp', async () => {
    const createdAt = new Date();

    for (let index = 0; index < 30; index += 1) {
      await addTracker({ createdAt });
    }

    const first = await readTrackers(database, { ownerId: 'owner' }, null);
    const second = await readTrackers(database, { ownerId: 'owner' }, first.nextCursor);
    const ids = new Set([...first.items, ...second.items].map((tracker) => tracker.id));

    expect([first.items.length, second.items.length, ids.size, second.nextCursor]).toEqual([25, 5, 30, null]);
  });
});

describe('connecting the extension', () => {
  function authorize(redirectUri: string, headers: Record<string, string> = {}) {
    const url = new URL('/api/extension/authorize', appOrigin);

    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('state', 'state-1');

    return handleExtensionAuthorize(new Request(url, { headers }), database, config);
  }

  test('gives an allowed extension a working session', async () => {
    const token = await createSession(database, 'owner', 'web');
    const response = await authorize(`${extensionOrigin}/`, { cookie: `__Host-session=${token}` });
    const target = new URL(response.headers.get('location') ?? '');
    const result = new URLSearchParams(target.hash.slice(1));
    const request = new Request(appOrigin, { headers: { authorization: `Bearer ${result.get('access_token')}` } });

    expect(target.origin).toBe(extensionOrigin);
    expect(result.get('state')).toBe('state-1');
    expect(await findSession(database, request)).toMatchObject({ client: 'extension', ownerId: 'owner' });
  });

  test('never sends a token to another origin', async () => {
    const token = await createSession(database, 'owner', 'web');
    const response = await authorize('https://evil.example.com/', { cookie: `__Host-session=${token}` });

    expect(response.status).toBe(403);
    expect(response.headers.get('location')).toBeNull();
  });

  test('sends a signed-out owner through Google and back', async () => {
    const login = new URL((await authorize(`${extensionOrigin}/`)).headers.get('location') ?? '');

    expect(login.pathname).toBe('/api/auth/google');
    expect(login.searchParams.get('returnTo')).toMatch(/^\/api\/extension\/authorize\?/);
  });
});

describe('deleting a tracker', () => {
  test('removes its details and activity, and leaves other trackers alone', async () => {
    const deleted = await addTracker({ links: ['https://example.com/'], subject: 'Deleted' });
    const kept = await addTracker({ subject: 'Kept' });

    await recordOpen(database, readToken(deleted.pixelUrl), recipientVisit);
    await recordClick(database, readToken(deleted.links[0]?.trackedUrl ?? ''), recipientVisit);
    await recordOpen(database, readToken(kept.pixelUrl), recipientVisit);
    await deleteTracker(database, { ownerId: 'owner', trackerId: deleted.trackerId });

    expect((await readTrackers(database, { ownerId: 'owner' }, null)).items).toMatchObject([{ opens: 1, subject: 'Kept' }]);
    expect((await readActivity(database, { ownerId: 'owner' }, null)).items).toHaveLength(1);
    expect(await database.select().from(trackers).where(eq(trackers.id, deleted.trackerId))).toMatchObject([
      { recipientEmails: [], senderEmail: null, subject: null },
    ]);
  });

  test('keeps the image working in emails that were already sent', async () => {
    const { pixelUrl, trackerId } = await addTracker();

    await deleteTracker(database, { ownerId: 'owner', trackerId });

    const response = await handlePixel(recipientVisit, database, readToken(pixelUrl));

    expect(response.headers.get('content-type')).toBe('image/gif');
    expect(await database.select().from(trackerEvents)).toHaveLength(0);
  });

  test('keeps links working in emails that were already sent, without recording clicks', async () => {
    const { links, trackerId } = await addTracker({ links: ['https://example.com/doc'] });

    await deleteTracker(database, { ownerId: 'owner', trackerId });

    const response = await handleClick(recipientVisit, database, readToken(links[0]?.trackedUrl ?? ''));

    expect(response.headers.get('location')).toBe('https://example.com/doc');
    expect(await database.select().from(trackerEvents)).toHaveLength(0);
    expect(await database.select().from(trackerLinks)).toHaveLength(1);
  });

  test('refuses to delete a tracker of someone else', async () => {
    const { pixelUrl, trackerId } = await addTracker({ ownerId: 'other' });

    await recordOpen(database, readToken(pixelUrl), recipientVisit);
    await deleteTracker(database, { ownerId: 'owner', trackerId });

    expect(await database.select().from(trackers)).toMatchObject([{ deletedAt: null, subject: 'Hello' }]);
    expect(await database.select().from(trackerEvents)).toHaveLength(1);
  });
});
