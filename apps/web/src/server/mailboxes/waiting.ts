import { type SQL, and, asc, count, desc, eq, exists, gt, gte, lt, not, or } from 'drizzle-orm';

import { alias } from 'drizzle-orm/sqlite-core';

import type { AccountScope } from '../account-scope';

import type { Database } from '../db/client';

import { dismissals, mailboxes, messages } from '../db/schema';

const DAY_MS = 24 * 60 * 60 * 1000;
const LIST_SIZE = 50;

export const WAITING_DAYS = 30;

/** People need time to answer, so a sent message only counts as waiting after this long. */
export const REPLY_GRACE_DAYS = 2;

export async function readWaiting(database: Database, { account, ownerId }: AccountScope, now = new Date()) {
  const later = alias(messages, 'later');
  // Whoever did not send the last real message is the one being waited on.
  const isLatest = not(
    exists(
      database
        .select({ id: later.id })
        .from(later)
        .where(
          and(
            eq(later.mailboxId, messages.mailboxId),
            eq(later.threadId, messages.threadId),
            eq(later.isAutomated, false),
            or(gt(later.sentAt, messages.sentAt), and(eq(later.sentAt, messages.sentAt), gt(later.id, messages.id))),
          ),
        ),
    ),
  );
  const isDismissed = exists(
    database
      .select({ threadId: dismissals.threadId })
      .from(dismissals)
      .where(
        and(
          eq(dismissals.mailboxId, messages.mailboxId),
          eq(dismissals.threadId, messages.threadId),
          gte(dismissals.dismissedThrough, messages.sentAt),
        ),
      ),
  );

  async function readDirection(direction: 'inbound' | 'outbound', order: SQL, before?: Date) {
    const condition = and(
      eq(mailboxes.ownerId, ownerId),
      account ? eq(mailboxes.email, account) : undefined,
      eq(messages.expectsReply, true),
      eq(messages.direction, direction),
      gte(messages.sentAt, new Date(now.getTime() - WAITING_DAYS * DAY_MS)),
      before ? lt(messages.sentAt, before) : undefined,
      isLatest,
      not(isDismissed),
    );
    const [items, [counted]] = await Promise.all([
      database
        .select({
          direction: messages.direction,
          fromEmail: messages.fromEmail,
          fromName: messages.fromName,
          mailboxEmail: mailboxes.email,
          mailboxId: messages.mailboxId,
          sentAt: messages.sentAt,
          snippet: messages.snippet,
          subject: messages.subject,
          threadId: messages.threadId,
          toEmails: messages.toEmails,
        })
        .from(messages)
        .innerJoin(mailboxes, eq(mailboxes.id, messages.mailboxId))
        .where(condition)
        .orderBy(order)
        .limit(LIST_SIZE),
      database.select({ total: count() }).from(messages).innerJoin(mailboxes, eq(mailboxes.id, messages.mailboxId)).where(condition),
    ]);

    return { items, total: counted?.total ?? 0 };
  }

  const [onOwner, onOthers] = await Promise.all([
    readDirection('inbound', desc(messages.sentAt)),
    readDirection('outbound', asc(messages.sentAt), new Date(now.getTime() - REPLY_GRACE_DAYS * DAY_MS)),
  ]);

  return { onOthers, onOwner };
}
