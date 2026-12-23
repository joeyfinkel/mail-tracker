// @vitest-environment node
import { eq } from 'drizzle-orm';

import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import { createTestDatabase } from '../../test/database';

import type { Database } from '../db/client';

import { mailboxes, messages, owners } from '../db/schema';

import { decrypt, encrypt } from './encryption';

import { disconnectMailbox, dismissConversation, readMailboxes } from './manage';

import { saveMailbox } from './save';

import { syncAllMailboxes, syncMailbox } from './sync';

import { readWaiting } from './waiting';

const DAY_MS = 24 * 60 * 60 * 1000;
const encryptionKey = Buffer.alloc(32, 7).toString('base64');
const identity = { email: 'Me@example.com', emailVerified: true, name: null, subject: 'google-1' };

let database: Database;
let dispose: () => Promise<void>;

beforeAll(async () => {
  ({ database, dispose } = await createTestDatabase());
}, 30_000);

afterAll(() => dispose());

beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await database.delete(owners);
  await database
    .insert(owners)
    .values({ id: 'owner', googleSubject: 'google-1', email: 'me@example.com', name: null, createdAt: new Date() });
});

type FakeMessage = { daysAgo: number; from: string; labels?: string[]; thread: string; to: string };

/** Imitates the Gmail endpoints that syncing uses. Batch answers arrive in reverse order on purpose. */
function createGmail(stored: Record<string, FakeMessage>) {
  const gmail = {
    history: null as null | (() => Response),
    isRevoked: false,
    errorReason: undefined as string | undefined,
    messageStatus: 200,
    /** How many messages of one batch are answered before the rest is refused. */
    batchLimit: Infinity,
    pageSize: 50,
    stored,
    calls: [] as string[],
  };

  const fetcher: typeof fetch = async (input, init) => {
    const url = new URL(String(input));

    gmail.calls.push(url.pathname);

    if (url.pathname === '/token') {
      return gmail.isRevoked ? Response.json({ error: 'invalid_grant' }, { status: 400 }) : Response.json({ access_token: 'access' });
    }

    if (url.pathname.endsWith('/profile')) {
      return Response.json({ historyId: '100' });
    }

    if (url.pathname.endsWith('/messages')) {
      const start = Number(url.searchParams.get('pageToken') ?? 0);
      const ids = Object.keys(gmail.stored);
      const end = start + gmail.pageSize;

      return Response.json({
        messages: ids.slice(start, end).map((id) => ({ id })),
        ...(end < ids.length ? { nextPageToken: String(end) } : {}),
      });
    }

    if (url.pathname.endsWith('/history')) {
      return gmail.history?.() ?? Response.json({ historyId: '100' });
    }

    if (url.pathname.startsWith('/batch')) {
      const requested = Array.from(String(init?.body).matchAll(/Content-ID: <item-(\d+)>\r\n\r\nGET \S+\/messages\/([^?]+)/g));
      const parts = requested.reverse().map(([, index, id = ''], position) => {
        const message = gmail.stored[id];
        const status = !message ? 404 : position < gmail.batchLimit ? gmail.messageStatus : 429;
        const body = !message
          ? { error: { code: 404 } }
          : status !== 200
            ? { error: { code: status, errors: [{ reason: gmail.errorReason }] } }
            : {
                id,
                threadId: message.thread,
                internalDate: String(Date.now() - message.daysAgo * DAY_MS),
                labelIds: message.labels ?? ['INBOX'],
                snippet: `Snippet {${id}}`,
                payload: {
                  headers: [
                    { name: 'From', value: message.from },
                    { name: 'To', value: message.to },
                    { name: 'Subject', value: `Subject ${message.thread}` },
                  ],
                },
              };

        return `--b\r\nContent-Type: application/http\r\nContent-ID: <response-item-${index}>\r\n\r\nHTTP/1.1 ${status} X\r\n\r\n${JSON.stringify(body)}\r\n`;
      });

      return new Response(`${parts.join('')}--b--`, { headers: { 'content-type': 'multipart/mixed; boundary=b' } });
    }

    throw new Error(`Unexpected request to ${url.pathname}`);
  };

  return Object.assign(gmail, { fetcher });
}

function fromMaya(thread: string, daysAgo: number): FakeMessage {
  return { daysAgo, from: 'Maya <maya@example.com>', thread, to: 'me@example.com' };
}

function toMaya(thread: string, daysAgo: number): FakeMessage {
  return { daysAgo, from: 'me@example.com', labels: ['SENT'], thread, to: 'maya@example.com' };
}

function connect(changes: Partial<typeof identity> = {}) {
  return saveMailbox(database, { encryptionKey, identity: { ...identity, ...changes }, ownerId: 'owner', refreshToken: 'refresh' });
}

function createContext(fetcher: typeof fetch) {
  return { clientId: 'client', clientSecret: 'secret', database, encryptionKey, fetcher, pause: async () => undefined };
}

async function readMailbox(id: string) {
  const [mailbox] = await database.select().from(mailboxes).where(eq(mailboxes.id, id));

  return mailbox;
}

async function readIds() {
  const rows = await database.select({ id: messages.id }).from(messages).orderBy(messages.id);

  return rows.map((row) => row.id);
}

describe('encryption', () => {
  test('restores a value only for the account it was encrypted for', async () => {
    const encrypted = await encrypt('refresh', encryptionKey, 'google-1');

    expect(encrypted).not.toContain('refresh');
    expect(await decrypt(encrypted, encryptionKey, 'google-1')).toBe('refresh');
    await expect(decrypt(encrypted, encryptionKey, 'google-2')).rejects.toThrow();
  });
});

describe('importing', () => {
  test('continues over several pages and runs', async () => {
    const gmail = createGmail(Object.fromEntries(Array.from({ length: 5 }, (_, index) => [`m${index}`, fromMaya(`t${index}`, 1)])));
    const id = await connect();

    gmail.pageSize = 1;
    await syncMailbox(createContext(gmail.fetcher), id, 2);

    expect(await readIds()).toEqual(['m0', 'm1']);
    expect(await readMailbox(id)).toMatchObject({ historyId: '100', importPageToken: '2', leaseExpiresAt: null, status: 'importing' });

    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readIds()).toHaveLength(5);
    expect(await readMailbox(id)).toMatchObject({ importPageToken: null, status: 'current' });
  });

  test('reports trouble and resumes from the same position', async () => {
    const gmail = createGmail({ m1: fromMaya('t1', 1) });
    const id = await connect();

    gmail.messageStatus = 500;
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readMailbox(id)).toMatchObject({ historyId: null, leaseExpiresAt: null, status: 'failing' });

    gmail.messageStatus = 200;
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readIds()).toEqual(['m1']);
    expect(await readMailbox(id)).toMatchObject({ status: 'current' });
  });

  test.each([
    [429, undefined],
    [403, 'userRateLimitExceeded'],
  ])('waits for the next run without reporting trouble when Gmail limits it with status %i', async (status, reason) => {
    const gmail = createGmail({ m1: fromMaya('t1', 1), m2: fromMaya('t2', 1) });
    const id = await connect();

    gmail.pageSize = 1;
    await syncMailbox(createContext(gmail.fetcher), id, 1);
    gmail.messageStatus = status;
    gmail.errorReason = reason;
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readMailbox(id)).toMatchObject({ importPageToken: '1', leaseExpiresAt: null, status: 'importing' });

    gmail.messageStatus = 200;
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readIds()).toEqual(['m1', 'm2']);
    expect(await readMailbox(id)).toMatchObject({ status: 'current' });
  });

  test('asks again only for the messages that Gmail refused', async () => {
    const gmail = createGmail(Object.fromEntries(Array.from({ length: 5 }, (_, index) => [`m${index}`, fromMaya(`t${index}`, 1)])));
    const id = await connect();

    gmail.batchLimit = 2;
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readIds()).toHaveLength(5);
    expect(gmail.calls.filter((path) => path.startsWith('/batch'))).toHaveLength(3);
    expect(await readMailbox(id)).toMatchObject({ status: 'current' });
  });

  test('reports trouble when Gmail refuses permission', async () => {
    const gmail = createGmail({ m1: fromMaya('t1', 1) });
    const id = await connect();

    gmail.messageStatus = 403;
    gmail.errorReason = 'domainPolicy';
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readMailbox(id)).toMatchObject({ status: 'failing' });
  });

  test("stays within Gmail's limit per account while two accounts import together", async () => {
    const gmail = createGmail(Object.fromEntries(Array.from({ length: 8 }, (_, index) => [`m${index}`, fromMaya(`t${index}`, 1)])));

    await connect();
    await connect({ email: 'other@example.com', subject: 'google-2' });
    gmail.pageSize = 1;
    await syncAllMailboxes(createContext(gmail.fetcher));

    expect(await readMailboxes(database, 'owner')).toMatchObject([
      { email: 'me@example.com', messageCount: 5, status: 'importing' },
      { email: 'other@example.com', messageCount: 5, status: 'importing' },
    ]);
  });

  test('asks for access again after it was withdrawn, and then stops trying', async () => {
    const gmail = createGmail({});
    const id = await connect();

    gmail.isRevoked = true;
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readMailbox(id)).toMatchObject({ status: 'reauthorize' });

    gmail.calls.length = 0;
    await syncAllMailboxes(createContext(gmail.fetcher));

    expect(gmail.calls).toEqual([]);
    expect(await connect()).toBe(id);
    expect(await readMailbox(id)).toMatchObject({ status: 'importing' });
  });

  test('skips a mailbox that another run is working on', async () => {
    const gmail = createGmail({});
    const id = await connect();

    await database.update(mailboxes).set({ leaseExpiresAt: new Date(Date.now() + 60_000) });
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(gmail.calls).toEqual([]);
  });
});

describe('following changes', () => {
  test('adds new messages and removes deleted or trashed ones', async () => {
    const gmail = createGmail({ m1: fromMaya('t1', 1), m2: fromMaya('t2', 1), m3: fromMaya('t3', 1) });
    const id = await connect();

    await syncMailbox(createContext(gmail.fetcher), id);

    gmail.stored = { m1: fromMaya('t1', 1), m3: { ...fromMaya('t3', 1), labels: ['TRASH'] }, m4: toMaya('t1', 0) };
    gmail.history = () =>
      Response.json({
        historyId: '200',
        history: [
          { id: '150', messagesAdded: [{ message: { id: 'm4' } }], messagesDeleted: [{ message: { id: 'm2' } }] },
          { id: '160', labelsAdded: [{ message: { id: 'm3' } }] },
        ],
      });
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readIds()).toEqual(['m1', 'm4']);
    expect(await readMailbox(id)).toMatchObject({ historyId: '200', status: 'current' });
  });

  test('keeps its position when changes could not be stored', async () => {
    const gmail = createGmail({ m1: fromMaya('t1', 1) });
    const id = await connect();

    await syncMailbox(createContext(gmail.fetcher), id);
    gmail.messageStatus = 500;
    gmail.history = () => Response.json({ historyId: '200', history: [{ id: '150', messagesAdded: [{ message: { id: 'm1' } }] }] });
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readMailbox(id)).toMatchObject({ historyId: '100', status: 'failing' });
  });

  test('does not skip changes behind an empty page', async () => {
    const gmail = createGmail({});
    const id = await connect();

    await syncMailbox(createContext(gmail.fetcher), id);

    const pages = [
      { historyId: '200', nextPageToken: 'next' },
      { historyId: '200', history: [{ id: '150', messagesAdded: [{ message: { id: 'm1' } }] }] },
    ];

    gmail.stored = { m1: fromMaya('t1', 0) };
    gmail.history = () => Response.json(pages.shift());
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readIds()).toEqual(['m1']);
  });

  test('imports again when Gmail has forgotten the position', async () => {
    const gmail = createGmail({ m1: fromMaya('t1', 1) });
    const id = await connect();

    await syncMailbox(createContext(gmail.fetcher), id);
    gmail.stored = { m2: fromMaya('t2', 1) };
    gmail.history = () => new Response(null, { status: 404 });
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readMailbox(id)).toMatchObject({ historyId: null, status: 'importing' });

    gmail.history = null;
    await syncMailbox(createContext(gmail.fetcher), id);

    expect(await readIds()).toEqual(['m2']);
  });
});

describe('waiting conversations', () => {
  test('depend on who wrote last', async () => {
    const gmail = createGmail({
      a1: toMaya('answered', 6),
      a2: fromMaya('answered', 5),
      b1: fromMaya('asked', 6),
      b2: toMaya('asked', 5),
      c1: toMaya('recent', 1),
      d1: fromMaya('old', 40),
      e1: fromMaya('auto', 4),
      e2: { ...fromMaya('auto', 3), from: 'no-reply@example.com' },
    });
    const id = await connect();

    await syncMailbox(createContext(gmail.fetcher), id);

    const waiting = await readWaiting(database, { ownerId: 'owner' });

    expect(waiting.onOwner.items.map((item) => item.threadId)).toEqual(['auto', 'answered']);
    expect(waiting.onOthers.items).toMatchObject([{ mailboxEmail: 'me@example.com', threadId: 'asked', toEmails: ['maya@example.com'] }]);
    expect(waiting.onOwner.total).toBe(2);
    expect(await readWaiting(database, { ownerId: 'someone-else' })).toMatchObject({ onOwner: { total: 0 }, onOthers: { total: 0 } });
  });

  test('combine every connected account and name the one that received the message', async () => {
    const personal = createGmail({ m1: fromMaya('t1', 3) });
    const work = createGmail({ m1: { ...fromMaya('t1', 4), to: 'work@example.com' } });

    await syncMailbox(createContext(personal.fetcher), await connect());
    await syncMailbox(createContext(work.fetcher), await connect({ email: 'work@example.com', subject: 'google-2' }));

    const { onOwner } = await readWaiting(database, { ownerId: 'owner' });

    // Both accounts use the same message and thread IDs, which must not mix them up.
    expect(onOwner.items.map((item) => item.mailboxEmail)).toEqual(['me@example.com', 'work@example.com']);

    const filtered = await readWaiting(database, { account: 'work@example.com', ownerId: 'owner' });

    expect(filtered.onOwner).toMatchObject({ items: [{ mailboxEmail: 'work@example.com' }], total: 1 });
  });

  test('return after a dismissal once a newer message arrives', async () => {
    const gmail = createGmail({ m1: fromMaya('t1', 3) });
    const mailboxId = await connect();

    await syncMailbox(createContext(gmail.fetcher), mailboxId);

    const [item] = (await readWaiting(database, { ownerId: 'owner' })).onOwner.items;

    await dismissConversation(database, { mailboxId, ownerId: 'owner', threadId: 't1', through: item?.sentAt ?? new Date(0) });

    expect((await readWaiting(database, { ownerId: 'owner' })).onOwner.total).toBe(0);

    gmail.stored = { ...gmail.stored, m2: fromMaya('t1', 1) };
    gmail.history = () => Response.json({ historyId: '200', history: [{ id: '150', messagesAdded: [{ message: { id: 'm2' } }] }] });
    await syncMailbox(createContext(gmail.fetcher), mailboxId);

    expect((await readWaiting(database, { ownerId: 'owner' })).onOwner.total).toBe(1);
    await expect(
      dismissConversation(database, { mailboxId, ownerId: 'someone-else', threadId: 't1', through: new Date() }),
    ).rejects.toThrow();
  });
});

describe('disconnecting', () => {
  test('deletes only that mailbox and gives up its access', async () => {
    const gmail = createGmail({ m1: fromMaya('t1', 1) });
    const first = await connect();
    const second = await connect({ email: 'other@example.com', subject: 'google-2' });
    const revoke = vi.fn<typeof fetch>(async () => new Response());

    await syncAllMailboxes(createContext(gmail.fetcher));
    await disconnectMailbox(database, { encryptionKey, mailboxId: first, ownerId: 'someone-else' }, revoke);

    expect(revoke).not.toHaveBeenCalled();

    await disconnectMailbox(database, { encryptionKey, mailboxId: first, ownerId: 'owner' }, revoke);

    expect(String(revoke.mock.calls[0]?.[1]?.body)).toBe('token=refresh');
    expect(await readMailboxes(database, 'owner')).toMatchObject([{ id: second, email: 'other@example.com', messageCount: 1 }]);
    expect(await database.select().from(messages)).toHaveLength(1);
  });
});
