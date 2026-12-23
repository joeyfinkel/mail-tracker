import { and, desc, eq, exists, isNull, max, or, sql } from 'drizzle-orm';

import type { Database } from '../db/client';

import { dismissals, mailboxes, messages, trackerEvents, trackers } from '../db/schema';

import { isSentEmail } from '../trackers/sent-email';

type ConversationReference = { account: string; ownerId: string; threadId: string };

async function readWaitingState(database: Database, { account, ownerId, threadId }: ConversationReference) {
  const [latest] = await database
    .select({
      direction: messages.direction,
      dismissedThrough: dismissals.dismissedThrough,
      expectsReply: messages.expectsReply,
      sentAt: messages.sentAt,
    })
    .from(messages)
    .innerJoin(mailboxes, eq(mailboxes.id, messages.mailboxId))
    .leftJoin(dismissals, and(eq(dismissals.mailboxId, messages.mailboxId), eq(dismissals.threadId, messages.threadId)))
    .where(
      and(eq(mailboxes.ownerId, ownerId), eq(mailboxes.email, account), eq(messages.threadId, threadId), eq(messages.isAutomated, false)),
    )
    .orderBy(desc(messages.sentAt), desc(messages.id))
    .limit(1);

  if (!latest?.expectsReply || (latest.dismissedThrough && latest.dismissedThrough >= latest.sentAt)) {
    return null;
  }

  return { since: latest.sentAt, who: latest.direction === 'inbound' ? ('owner' as const) : ('others' as const) };
}

async function readEngagement(database: Database, { account, ownerId, threadId }: ConversationReference) {
  const wasSentHere = exists(
    database
      .select({ id: messages.id })
      .from(messages)
      .innerJoin(mailboxes, eq(mailboxes.id, messages.mailboxId))
      .where(and(eq(mailboxes.ownerId, ownerId), eq(mailboxes.email, account), eq(messages.threadId, threadId), isSentEmail)),
  );
  const [engagement] = await database
    .select({
      clicks: sql<number>`coalesce(sum(${trackerEvents.type} = 'click'), 0)`,
      lastActivityAt: max(trackerEvents.occurredAt),
      opens: sql<number>`coalesce(sum(${trackerEvents.type} = 'open'), 0)`,
      trackedCount: sql<number>`count(distinct ${trackers.id})`,
    })
    .from(trackers)
    .leftJoin(trackerEvents, and(eq(trackerEvents.trackerId, trackers.id), eq(trackerEvents.classification, 'counted')))
    .where(
      and(
        eq(trackers.ownerId, ownerId),
        isNull(trackers.deletedAt),
        eq(trackers.senderEmail, account),
        or(eq(trackers.threadId, threadId), and(isNull(trackers.threadId), wasSentHere)),
      ),
    );

  if (!engagement?.trackedCount) {
    return null;
  }

  const { clicks, lastActivityAt, opens, trackedCount } = engagement;

  return { clicks, lastActivityAt, opens, trackedCount };
}

/** Summarizes one Gmail conversation: who owes a reply, and whether its tracked emails were opened. */
export async function readConversation(database: Database, reference: ConversationReference) {
  const [waiting, engagement] = await Promise.all([readWaitingState(database, reference), readEngagement(database, reference)]);

  return { engagement, waiting };
}
