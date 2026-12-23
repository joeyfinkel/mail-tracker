import { and, asc, count, eq } from 'drizzle-orm';

import type { Database } from '../db/client';

import { dismissals, mailboxes, messages } from '../db/schema';

import { decrypt } from './encryption';

import { revokeAccess } from './gmail';

export async function readMailboxes(database: Database, ownerId: string) {
  return database
    .select({
      id: mailboxes.id,
      email: mailboxes.email,
      messageCount: count(messages.id),
      status: mailboxes.status,
      syncedAt: mailboxes.syncedAt,
    })
    .from(mailboxes)
    .leftJoin(messages, eq(messages.mailboxId, mailboxes.id))
    .where(eq(mailboxes.ownerId, ownerId))
    .groupBy(mailboxes.id)
    .orderBy(asc(mailboxes.createdAt));
}

type MailboxReference = { mailboxId: string; ownerId: string };

/** Deletes a mailbox with everything stored from it, then gives up access at Google. */
export async function disconnectMailbox(
  database: Database,
  { encryptionKey, mailboxId, ownerId }: MailboxReference & { encryptionKey: string | undefined },
  fetcher: typeof fetch = fetch,
) {
  const [mailbox] = await database
    .delete(mailboxes)
    .where(and(eq(mailboxes.id, mailboxId), eq(mailboxes.ownerId, ownerId)))
    .returning();

  if (!mailbox || !encryptionKey) {
    return;
  }

  try {
    await revokeAccess(await decrypt(mailbox.encryptedRefreshToken, encryptionKey, mailbox.googleSubject), fetcher);
  } catch (error) {
    // The stored token is already gone, so the app has lost access either way.
    console.error('Revoking Google access failed', error instanceof Error ? error.message : 'unknown error');
  }
}

type DismissInput = MailboxReference & { threadId: string; through: Date };

export async function dismissConversation(database: Database, { mailboxId, ownerId, threadId, through }: DismissInput) {
  const [mailbox] = await database
    .select({ id: mailboxes.id })
    .from(mailboxes)
    .where(and(eq(mailboxes.id, mailboxId), eq(mailboxes.ownerId, ownerId)));

  if (!mailbox) {
    throw new Error('Mailbox not found');
  }

  await database
    .insert(dismissals)
    .values({ mailboxId, threadId, dismissedThrough: through })
    .onConflictDoUpdate({ target: [dismissals.mailboxId, dismissals.threadId], set: { dismissedThrough: through } });
}
