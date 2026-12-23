import { and, asc, eq, isNotNull } from 'drizzle-orm';

import type { Database } from './db/client';

import { mailboxes, trackers } from './db/schema';

/** Lists every Gmail account the owner has data from. Trackers can come from an account that is not connected. */
export async function readAccounts(database: Database, ownerId: string) {
  const [connected, senders] = await Promise.all([
    database.select({ email: mailboxes.email }).from(mailboxes).where(eq(mailboxes.ownerId, ownerId)).orderBy(asc(mailboxes.createdAt)),
    database
      .selectDistinct({ email: trackers.senderEmail })
      .from(trackers)
      .where(and(eq(trackers.ownerId, ownerId), isNotNull(trackers.senderEmail)))
      .orderBy(asc(trackers.senderEmail)),
  ]);

  return Array.from(new Set([...connected, ...senders].flatMap(({ email }) => email ?? [])));
}
