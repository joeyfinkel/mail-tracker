// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { createTestDatabase } from '../../test/database';

import { createSession } from '../auth/session';

import type { Database } from '../db/client';

import { dismissals, mailboxes, messages, owners, trackerEvents } from '../db/schema';

import { createTracker } from '../trackers/create';

import { readConversation } from './conversation';

import { handleReadConversation } from './handlers';

const HOUR_MS = 60 * 60 * 1000;
const now = Date.now();
const reference = { account: 'me@example.com', ownerId: 'owner', threadId: 'a1' };

let database: Database;
let dispose: () => Promise<void>;

beforeAll(async () => {
  ({ database, dispose } = await createTestDatabase());
}, 30_000);

afterAll(() => dispose());

beforeEach(async () => {
  await database.delete(owners);
  await database.insert(owners).values({ id: 'owner', googleSubject: '1', email: 'me@example.com', createdAt: new Date() });
  await database.insert(mailboxes).values({
    id: 'mailbox',
    ownerId: 'owner',
    googleSubject: '1',
    email: 'me@example.com',
    encryptedRefreshToken: 'token',
    status: 'current',
    createdAt: new Date(),
  });
});

function addMessage(id: string, changes: Partial<typeof messages.$inferInsert> = {}) {
  return database.insert(messages).values({
    mailboxId: 'mailbox',
    id,
    threadId: 'a1',
    direction: 'outbound',
    fromEmail: 'me@example.com',
    toEmails: ['maya@example.com'],
    subject: 'Contract',
    sentAt: new Date(now - 5 * HOUR_MS),
    isAutomated: false,
    expectsReply: true,
    ...changes,
  });
}

async function addOpenedTracker(changes: { senderEmail?: string; subject?: string; threadId?: string; sentHoursAgo?: number } = {}) {
  const { sentHoursAgo = 5, ...tracker } = changes;
  const { trackerId } = await createTracker(database, {
    appOrigin: 'https://mail.example.com',
    now: new Date(now - sentHoursAgo * HOUR_MS - 60_000),
    ownerId: 'owner',
    tracker: { links: [], recipientEmails: ['maya@example.com'], senderEmail: 'me@example.com', ...tracker },
  });

  await database.insert(trackerEvents).values(
    (['counted', 'self'] as const).map((classification) => ({
      id: crypto.randomUUID(),
      trackerId,
      type: 'open' as const,
      classification,
      clientCategory: 'desktop' as const,
      occurredAt: new Date(now),
    })),
  );
}

describe('reading a conversation', () => {
  test('recognizes the tracker of the email that started it', async () => {
    await addMessage('m1');
    await addOpenedTracker({ subject: 'Contract' });
    await addOpenedTracker({ subject: 'Something else' });
    await addOpenedTracker({ senderEmail: 'work@example.com', subject: 'Contract' });
    await addOpenedTracker({ sentHoursAgo: 100, subject: 'Contract' });

    expect(await readConversation(database, reference)).toEqual({
      engagement: { clicks: 0, lastActivityAt: new Date(now), opens: 1, trackedCount: 1 },
      waiting: { since: new Date(now - 5 * HOUR_MS), who: 'others' },
    });
  });

  test('recognizes a tracked reply by its conversation', async () => {
    await addOpenedTracker({ threadId: 'a1' });
    await addOpenedTracker({ threadId: 'b2' });

    expect((await readConversation(database, reference)).engagement).toMatchObject({ opens: 1, trackedCount: 1 });
  });

  test('knows who owes a reply until the conversation is dismissed', async () => {
    const sentAt = new Date(now - HOUR_MS);

    await addMessage('m1');
    await addMessage('m2', { direction: 'inbound', fromEmail: 'maya@example.com', sentAt });
    await addMessage('m3', { direction: 'inbound', isAutomated: true, expectsReply: false, sentAt: new Date(now) });

    expect((await readConversation(database, reference)).waiting).toEqual({ since: sentAt, who: 'owner' });

    await database.insert(dismissals).values({ mailboxId: 'mailbox', threadId: 'a1', dismissedThrough: sentAt });

    expect((await readConversation(database, reference)).waiting).toBeNull();
  });

  test('is only available to the owner', async () => {
    const url = 'https://mail.example.com/api/conversations?account=me@example.com&threadId=a1';
    const authorization = `Bearer ${await createSession(database, 'owner', 'extension')}`;

    await addMessage('m1');

    expect((await handleReadConversation(new Request(url), database)).status).toBe(401);
    expect((await handleReadConversation(new Request(url, { headers: { authorization } }), database)).status).toBe(200);
    expect((await handleReadConversation(new Request(`${url}%22`, { headers: { authorization } }), database)).status).toBe(400);
    expect(await readConversation(database, { ...reference, ownerId: 'someone-else' })).toEqual({ engagement: null, waiting: null });
  });
});
