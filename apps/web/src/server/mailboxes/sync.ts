import { and, asc, eq, inArray, isNull, lt, ne, or, sql } from 'drizzle-orm';

import type { Database } from '../db/client';

import { mailboxes, messages } from '../db/schema';

import { decrypt } from './encryption';

import { AuthorizationLostError, BATCH_SIZE, PositionExpiredError, RateLimitedError, createGmailClient } from './gmail';

import { normalizeMessage } from './normalize';

export const IMPORT_DAYS = 90;

const LEASE_MS = 3 * 60 * 1000;

// Each step saves its position, so a long import simply continues in the next run. All mailboxes in a run share
// these steps, which keeps the run inside the request and query limits of a single Worker invocation.
const STEPS_PER_RUN = 10;

// Gmail lets an app read 300 messages per minute from one account, and an import step reads up to 50.
const STEPS_PER_MAILBOX = 5;

type Mailbox = typeof mailboxes.$inferSelect;
type GmailClient = Awaited<ReturnType<typeof createGmailClient>>;

export type SyncContext = {
  clientId: string;
  clientSecret: string;
  database: Database;
  encryptionKey: string;
  fetcher?: typeof fetch;
  pause?: (milliseconds: number) => Promise<void>;
};

async function storeMessages(database: Database, client: GmailClient, mailbox: Mailbox, ids: string[]) {
  for (let start = 0; start < ids.length; start += BATCH_SIZE) {
    const batchIds = ids.slice(start, start + BATCH_SIZE);
    const { messages: found, missingIds } = await client.getMessages(batchIds);
    const kept = found.flatMap((message) => normalizeMessage(message, mailbox.email) ?? []);
    const keptIds = new Set(kept.map((message) => message.id));
    const removedIds = [...missingIds, ...found.map((message) => message.id).filter((id) => !keptIds.has(id))];

    if (kept.length > 0) {
      // One JSON parameter keeps a whole batch in a single statement, well inside D1's limits.
      await database.run(sql`
        insert into messages (
          mailbox_id, id, thread_id, direction, from_email, from_name, to_emails, subject, snippet, sent_at, is_automated, expects_reply
        )
        select
          ${mailbox.id}, value ->> 'id', value ->> 'threadId', value ->> 'direction', value ->> 'fromEmail', value ->> 'fromName',
          value -> 'toEmails', value ->> 'subject', value ->> 'snippet', value ->> 'sentAt', value ->> 'isAutomated', value ->> 'expectsReply'
        from json_each(${JSON.stringify(kept)})
        where true
        on conflict (mailbox_id, id) do update set
          is_automated = excluded.is_automated, expects_reply = excluded.expects_reply, snippet = excluded.snippet
      `);
    }

    if (removedIds.length > 0) {
      await database.delete(messages).where(and(eq(messages.mailboxId, mailbox.id), inArray(messages.id, removedIds)));
    }
  }
}

async function save(database: Database, mailbox: Mailbox, changes: Partial<Mailbox>): Promise<Mailbox> {
  // A lost connection leaves nothing to update, and a reconnection during this run must not be overwritten.
  const [saved] = await database
    .update(mailboxes)
    .set(changes)
    .where(and(eq(mailboxes.id, mailbox.id), eq(mailboxes.encryptedRefreshToken, mailbox.encryptedRefreshToken)))
    .returning();

  if (!saved) {
    throw new Error('The mailbox changed during this sync');
  }

  return saved;
}

async function importPage(database: Database, client: GmailClient, mailbox: Mailbox) {
  if (!mailbox.historyId) {
    // A new import may follow a gap in which messages were deleted, so it starts from nothing.
    await database.delete(messages).where(eq(messages.mailboxId, mailbox.id));
  }

  const historyId = mailbox.historyId ?? (await client.getHistoryId());
  const page = await client.listMessages(`newer_than:${IMPORT_DAYS}d`, mailbox.importPageToken);

  await storeMessages(
    database,
    client,
    mailbox,
    page.messages.map((message) => message.id),
  );

  const next = await save(database, mailbox, {
    historyId,
    importPageToken: page.nextPageToken ?? null,
    status: page.nextPageToken ? 'importing' : 'current',
    syncedAt: new Date(),
  });

  // Changes made during the import are picked up right after it.
  return { isDone: false, mailbox: next };
}

async function applyChanges(database: Database, client: GmailClient, mailbox: Mailbox, historyId: string) {
  let page = await client.listHistory(historyId);

  // Gmail can return an empty page before the changes that follow it.
  while (page.history.length === 0 && page.nextPageToken) {
    page = await client.listHistory(historyId, page.nextPageToken);
  }

  const changed = page.history.flatMap((record) => [
    ...record.messagesAdded,
    ...record.messagesDeleted,
    ...record.labelsAdded,
    ...record.labelsRemoved,
  ]);

  await storeMessages(database, client, mailbox, Array.from(new Set(changed.map((change) => change.message.id))));

  const lastRecordId = page.nextPageToken ? page.history.at(-1)?.id : undefined;
  const next = await save(database, mailbox, { historyId: lastRecordId ?? page.historyId, status: 'current', syncedAt: new Date() });

  return { isDone: !lastRecordId, mailbox: next };
}

/** Claims a mailbox for one run, or returns null when another run is already working on it. */
async function claimMailbox(database: Database, mailboxId: string) {
  const now = new Date();
  const [mailbox] = await database
    .update(mailboxes)
    .set({ leaseExpiresAt: new Date(now.getTime() + LEASE_MS) })
    .where(
      and(
        eq(mailboxes.id, mailboxId),
        ne(mailboxes.status, 'reauthorize'),
        or(isNull(mailboxes.leaseExpiresAt), lt(mailboxes.leaseExpiresAt, now)),
      ),
    )
    .returning();

  return mailbox ?? null;
}

export async function syncMailbox(context: SyncContext, mailboxId: string, steps = STEPS_PER_MAILBOX) {
  const { clientId, clientSecret, database, encryptionKey, fetcher = fetch, pause } = context;
  const claimed = await claimMailbox(database, mailboxId);

  if (!claimed) {
    return;
  }

  let mailbox = claimed;

  try {
    const refreshToken = await decrypt(mailbox.encryptedRefreshToken, encryptionKey, mailbox.googleSubject);
    const client = await createGmailClient({ clientId, clientSecret, refreshToken }, fetcher, pause);

    for (let step = 0; step < steps; step += 1) {
      const result =
        !mailbox.historyId || mailbox.importPageToken !== null
          ? await importPage(database, client, mailbox)
          : await applyChanges(database, client, mailbox, mailbox.historyId);

      mailbox = result.mailbox;

      if (result.isDone) {
        break;
      }
    }

    await save(database, mailbox, { leaseExpiresAt: null });
  } catch (error) {
    if (error instanceof RateLimitedError) {
      console.warn('Mailbox sync paused', error.message);
    } else {
      console.error('Mailbox sync failed', error instanceof Error ? error.message : 'unknown error');
    }

    await save(database, mailbox, { ...getRecovery(error), leaseExpiresAt: null }).catch(() => undefined);
  }
}

function getRecovery(error: unknown): Partial<Mailbox> {
  if (error instanceof AuthorizationLostError) {
    return { status: 'reauthorize' };
  }

  if (error instanceof PositionExpiredError) {
    return { historyId: null, importPageToken: null, status: 'importing' };
  }

  if (error instanceof RateLimitedError) {
    // Nothing is wrong with the connection, so the status stays as it was.
    return {};
  }

  // The saved position is unchanged, so the next run tries the same step again.
  return { status: 'failing' };
}

export async function syncAllMailboxes(context: SyncContext) {
  const connected = await context.database
    .select({ id: mailboxes.id })
    .from(mailboxes)
    .where(ne(mailboxes.status, 'reauthorize'))
    .orderBy(asc(mailboxes.syncedAt));

  const steps = Math.min(STEPS_PER_MAILBOX, Math.max(1, Math.floor(STEPS_PER_RUN / connected.length)));

  for (const { id } of connected) {
    await syncMailbox(context, id, steps);
  }
}
