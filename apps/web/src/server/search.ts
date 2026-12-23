import { type AnyColumn, and, desc, eq, gte, lt, max, or, sql } from 'drizzle-orm';

import { z } from 'zod';

import type { AccountScope } from './account-scope';

import type { Database } from './db/client';

import { mailboxes, messages, trackers } from './db/schema';

import { isInScope, selectTrackers } from './trackers/read';

const DAY_MS = 24 * 60 * 60 * 1000;
const CONVERSATION_LIMIT = 50;
const TRACKER_LIMIT = 25;
const TERM_LIMIT = 8;

export const criteriaSchema = z.object({
  after: z.iso.date().optional(),
  before: z.iso.date().optional(),
  q: z.string().trim().max(200).optional(),
});

export type SearchCriteria = z.output<typeof criteriaSchema>;

export function hasCriteria({ after, before, q }: SearchCriteria) {
  return Boolean(after || before || q);
}

/** Every word has to appear somewhere. D1 limits the length of LIKE patterns, so this looks for plain text instead. */
function containsEveryWord(columns: AnyColumn[], text = '') {
  const words = text.split(/\s+/).filter(Boolean).slice(0, TERM_LIMIT);

  return and(...words.map((word) => or(...columns.map((column) => sql`instr(lower(${column}), lower(${word})) > 0`))));
}

/** Both days are included. Days start at midnight UTC. */
function isBetween(column: AnyColumn, { after, before }: SearchCriteria) {
  return and(
    after ? gte(column, new Date(after)) : undefined,
    before ? lt(column, new Date(new Date(before).getTime() + DAY_MS)) : undefined,
  );
}

/** Finds conversations and tracked emails by their stored details. Full message text is never stored, so it cannot be searched. */
export async function readSearch(database: Database, scope: AccountScope, criteria: SearchCriteria) {
  if (!hasCriteria(criteria)) {
    return null;
  }

  const [conversations, trackedEmails] = await Promise.all([
    database
      .select({
        direction: messages.direction,
        fromEmail: messages.fromEmail,
        fromName: messages.fromName,
        mailboxEmail: mailboxes.email,
        // SQLite takes the other columns from the row that holds the maximum, so this is the newest match of each conversation.
        sentAt: max(messages.sentAt).mapWith(messages.sentAt),
        snippet: messages.snippet,
        subject: messages.subject,
        threadId: messages.threadId,
        toEmails: messages.toEmails,
      })
      .from(messages)
      .innerJoin(mailboxes, eq(mailboxes.id, messages.mailboxId))
      .where(
        and(
          eq(mailboxes.ownerId, scope.ownerId),
          scope.account ? eq(mailboxes.email, scope.account) : undefined,
          containsEveryWord([messages.subject, messages.fromName, messages.fromEmail, messages.toEmails, messages.snippet], criteria.q),
          isBetween(messages.sentAt, criteria),
        ),
      )
      .groupBy(messages.mailboxId, messages.threadId)
      .orderBy(desc(max(messages.sentAt)))
      .limit(CONVERSATION_LIMIT + 1),
    selectTrackers(
      database,
      and(
        isInScope(scope),
        containsEveryWord([trackers.subject, trackers.recipientEmails], criteria.q),
        isBetween(trackers.createdAt, criteria),
      ),
      TRACKER_LIMIT + 1,
    ),
  ]);

  return {
    conversations: conversations.slice(0, CONVERSATION_LIMIT),
    hasMoreConversations: conversations.length > CONVERSATION_LIMIT,
    hasMoreTrackers: trackedEmails.length > TRACKER_LIMIT,
    trackers: trackedEmails.slice(0, TRACKER_LIMIT),
  };
}
