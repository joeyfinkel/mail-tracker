// @vitest-environment node
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';

import { createTestDatabase } from '../test/database';

import { readAttention } from './attention';

import type { Database } from './db/client';

import { dismissals, mailboxes, messages, owners } from './db/schema';

import { createTracker } from './trackers/create';

const DAY_MS = 24 * 60 * 60 * 1000;
const now = Date.now();
const scope = { ownerId: 'owner' };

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
    sentAt: new Date(now - 5 * DAY_MS),
    isAutomated: false,
    expectsReply: true,
    ...changes,
  });
}

function addTracker(subject: string, daysAgo: number) {
  return createTracker(database, {
    appOrigin: 'https://mail.example.com',
    now: new Date(now - daysAgo * DAY_MS - 60_000),
    ownerId: 'owner',
    tracker: { links: [], recipientEmails: ['maya@example.com'], senderEmail: 'me@example.com', subject },
  });
}

test('ranks own replies first and lists an unopened conversation once', async () => {
  await addMessage('m1', { threadId: 'a1', subject: 'Unopened proposal' });
  await addTracker('Unopened proposal', 5);
  await addMessage('m2', { threadId: 'b1', subject: 'No answer' });
  await addMessage('m3', {
    threadId: 'c1',
    direction: 'inbound',
    fromEmail: 'sam@example.com',
    subject: 'Question',
    sentAt: new Date(now),
  });
  await addTracker('Never synced', 5);

  const { items, total } = await readAttention(database, scope);

  expect(total).toBe(4);
  expect(items.map(({ isUnopened, subject, waitingFor }) => [subject, waitingFor, isUnopened])).toEqual([
    ['Question', 'owner', false],
    ['Unopened proposal', 'others', true],
    ['No answer', 'others', false],
    ['Never synced', null, true],
  ]);
  expect((await readAttention(database, { ...scope, account: 'work@example.com' })).total).toBe(0);
});

test('forgets an unopened email once its conversation is answered or dismissed', async () => {
  await addMessage('m1', { threadId: 'a1', subject: 'Answered' });
  await addMessage('m2', { threadId: 'a1', direction: 'inbound', expectsReply: false, sentAt: new Date(now - DAY_MS) });
  await addTracker('Answered', 5);
  await addMessage('m3', { threadId: 'b1', subject: 'Dismissed' });
  await addTracker('Dismissed', 5);
  await database.insert(dismissals).values({ mailboxId: 'mailbox', threadId: 'b1', dismissedThrough: new Date(now) });

  expect(await readAttention(database, scope)).toEqual({ items: [], total: 0 });
});
