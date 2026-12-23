import { and, eq, sql } from 'drizzle-orm';

import { messages, trackers } from '../db/schema';

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

/**
 * Matches a tracker with the message it was sent in, for queries that use both tables.
 * A new email has no ID while it is written, so the subject, recipients and time have to be enough.
 */
export const isSentEmail = and(
  eq(messages.direction, 'outbound'),
  sql`${messages.subject} is ${trackers.subject}`,
  sql`${messages.sentAt} between ${trackers.createdAt} - ${MINUTE_MS} and ${trackers.createdAt} + ${DAY_MS}`,
  sql`exists (
    select 1 from json_each(${messages.toEmails}) as sent
    inner join json_each(${trackers.recipientEmails}) as tracked on tracked.value = sent.value
  )`,
);
