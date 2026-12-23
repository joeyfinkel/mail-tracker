// @vitest-environment node
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';

import { createTestDatabase } from '../test/database';

import type { Database } from './db/client';

import { mailboxes, messages, owners } from './db/schema';

import { readSearch } from './search';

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

function addTracker(subject: string) {
  return createTracker(database, {
    appOrigin: 'https://mail.example.com',
    now: new Date(now),
    ownerId: 'owner',
    tracker: { links: [], recipientEmails: ['maya@example.com'], senderEmail: 'me@example.com', subject },
  });
}

function search(q: string) {
  return readSearch(database, scope, { q });
}

test('finds every word in any detail, and lists a conversation once with its newest match', async () => {
  await addMessage('m1', { subject: 'Contract 100%' });
  await addMessage('m2', {
    direction: 'inbound',
    fromEmail: 'maya@example.com',
    fromName: 'Maya Chen',
    sentAt: new Date(now),
    subject: 'Re: Contract 100%',
  });
  await addMessage('m3', { subject: 'Lunch', threadId: 'b1', toEmails: ['sam@example.com'] });
  await addTracker('Contract 100%');

  expect(await search('MAYA contract')).toMatchObject({
    conversations: [{ sentAt: new Date(now), subject: 'Re: Contract 100%', threadId: 'a1' }],
    hasMoreConversations: false,
    trackers: [{ subject: 'Contract 100%' }],
  });
  expect((await search('100%'))?.conversations).toHaveLength(1);
  expect((await search('%'))?.conversations).toHaveLength(1);
  expect((await search('maya lunch'))?.conversations).toEqual([]);
  expect((await search('x'.repeat(200)))?.conversations).toEqual([]);
});

test('includes both days of a date range', async () => {
  await addMessage('m1', { sentAt: new Date('2026-12-01T00:00:00Z'), threadId: 'a1' });
  await addMessage('m2', { sentAt: new Date('2026-12-02T23:59:59Z'), threadId: 'b1' });
  await addMessage('m3', { sentAt: new Date('2026-12-03T00:00:00Z'), threadId: 'c1' });

  const results = await readSearch(database, scope, { after: '2026-12-01', before: '2026-12-02' });

  expect(results?.conversations.map((conversation) => conversation.threadId)).toEqual(['b1', 'a1']);
});

test('stays within the owner and the chosen account, and needs something to look for', async () => {
  await addMessage('m1', { subject: 'Contract' });
  await addTracker('Contract');

  expect(await readSearch(database, { ownerId: 'someone-else' }, { q: 'contract' })).toMatchObject({ conversations: [], trackers: [] });
  expect(await readSearch(database, { ...scope, account: 'work@example.com' }, { q: 'contract' })).toMatchObject({
    conversations: [],
    trackers: [],
  });
  expect(await readSearch(database, scope, {})).toBeNull();
});
