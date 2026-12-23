import { type SQL, and, desc, eq, gte, isNull, lt, min, or, sql } from 'drizzle-orm';

import type { AccountScope } from '../account-scope';

import type { Database } from '../db/client';

import { mailboxes, messages, trackerEvents, trackerLinks, trackers } from '../db/schema';

import { isSentEmail } from './sent-email';

const DAY_MS = 24 * 60 * 60 * 1000;
const PAGE_SIZE = 25;
const OVERVIEW_LIST_SIZE = 5;
const UNOPENED_LIST_SIZE = 50;

export const OVERVIEW_DAYS = 30;
/** People need time to open an email, so it only counts as unopened after this long. */
export const UNOPENED_AFTER_DAYS = 3;

type Cursor = { id: string; time: number };

function encodeCursor({ id, time }: Cursor) {
  return `${time}_${id}`;
}

function decodeCursor(value: string | null): Cursor | null {
  const match = value?.match(/^(\d+)_([\w-]+)$/);

  return match?.[1] && match[2] ? { id: match[2], time: Number(match[1]) } : null;
}

function paginate<Row extends { id: string }>(rows: Row[], getTime: (row: Row) => Date) {
  const items = rows.slice(0, PAGE_SIZE);
  const last = items.at(-1);

  return {
    items,
    nextCursor: rows.length > PAGE_SIZE && last ? encodeCursor({ id: last.id, time: getTime(last).getTime() }) : null,
  };
}

export function isInScope({ account, ownerId }: AccountScope) {
  return and(eq(trackers.ownerId, ownerId), isNull(trackers.deletedAt), account ? eq(trackers.senderEmail, account) : undefined);
}

const isCounted = eq(trackerEvents.classification, 'counted');

function summarizeEngagement(database: Database) {
  return database
    .select({
      trackerId: trackerEvents.trackerId,
      clicks: sql<number>`sum(${trackerEvents.type} = 'click')`.as('clicks'),
      // A click proves the message was open even when the image was blocked.
      firstOpenedAt: min(trackerEvents.occurredAt).as('first_opened_at'),
      opens: sql<number>`sum(${trackerEvents.type} = 'open')`.as('opens'),
    })
    .from(trackerEvents)
    .where(isCounted)
    .groupBy(trackerEvents.trackerId)
    .as('engagement');
}

function selectEvents(database: Database, condition: SQL | undefined, limit: number) {
  return database
    .select({
      id: trackerEvents.id,
      classification: trackerEvents.classification,
      clientCategory: trackerEvents.clientCategory,
      linkUrl: trackerLinks.url,
      occurredAt: trackerEvents.occurredAt,
      recipientEmails: trackers.recipientEmails,
      senderEmail: trackers.senderEmail,
      subject: trackers.subject,
      type: trackerEvents.type,
    })
    .from(trackerEvents)
    .innerJoin(trackers, eq(trackers.id, trackerEvents.trackerId))
    .leftJoin(trackerLinks, eq(trackerLinks.id, trackerEvents.linkId))
    .where(condition)
    .orderBy(desc(trackerEvents.occurredAt), desc(trackerEvents.id))
    .limit(limit);
}

export async function readActivity(database: Database, scope: AccountScope, cursorValue: string | null) {
  const cursor = decodeCursor(cursorValue);
  const isAfterCursor = cursor
    ? or(
        lt(trackerEvents.occurredAt, new Date(cursor.time)),
        and(eq(trackerEvents.occurredAt, new Date(cursor.time)), lt(trackerEvents.id, cursor.id)),
      )
    : undefined;
  const rows = await selectEvents(database, and(isInScope(scope), isAfterCursor), PAGE_SIZE + 1);

  return paginate(rows, (event) => event.occurredAt);
}

export function selectTrackers(database: Database, condition: SQL | undefined, limit: number) {
  const engagement = summarizeEngagement(database);

  return database
    .select({
      id: trackers.id,
      clicks: sql<number>`coalesce(${engagement.clicks}, 0)`,
      createdAt: trackers.createdAt,
      opens: sql<number>`coalesce(${engagement.opens}, 0)`,
      recipientEmails: trackers.recipientEmails,
      senderEmail: trackers.senderEmail,
      subject: trackers.subject,
    })
    .from(trackers)
    .leftJoin(engagement, eq(engagement.trackerId, trackers.id))
    .where(condition)
    .orderBy(desc(trackers.createdAt), desc(trackers.id))
    .limit(limit);
}

export async function readTrackers(database: Database, scope: AccountScope, cursorValue: string | null) {
  const cursor = decodeCursor(cursorValue);
  const isAfterCursor = cursor
    ? or(lt(trackers.createdAt, new Date(cursor.time)), and(eq(trackers.createdAt, new Date(cursor.time)), lt(trackers.id, cursor.id)))
    : undefined;
  const rows = await selectTrackers(database, and(isInScope(scope), isAfterCursor), PAGE_SIZE + 1);

  return paginate(rows, (tracker) => tracker.createdAt);
}

function findMedian(values: number[]) {
  const sorted = Array.from(values).sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle];

  if (upper === undefined) {
    return null;
  }

  return sorted.length % 2 === 0 ? ((sorted[middle - 1] ?? upper) + upper) / 2 : upper;
}

/** Reads tracked emails that nobody opened, with the conversation each belongs to when it is known. */
export async function readUnopened(database: Database, scope: AccountScope, now = new Date()) {
  const engagement = summarizeEngagement(database);
  const sentIn = database
    .select({ threadId: messages.threadId })
    .from(messages)
    .innerJoin(mailboxes, eq(mailboxes.id, messages.mailboxId))
    .where(and(eq(mailboxes.ownerId, trackers.ownerId), eq(mailboxes.email, trackers.senderEmail), isSentEmail))
    .limit(1);

  return database
    .select({
      id: trackers.id,
      createdAt: trackers.createdAt,
      recipientEmails: trackers.recipientEmails,
      senderEmail: trackers.senderEmail,
      subject: trackers.subject,
      threadId: sql<string | null>`coalesce(${trackers.threadId}, (${sentIn}))`,
    })
    .from(trackers)
    .leftJoin(engagement, eq(engagement.trackerId, trackers.id))
    .where(
      and(
        isInScope(scope),
        isNull(engagement.trackerId),
        gte(trackers.createdAt, new Date(now.getTime() - OVERVIEW_DAYS * DAY_MS)),
        lt(trackers.createdAt, new Date(now.getTime() - UNOPENED_AFTER_DAYS * DAY_MS)),
      ),
    )
    .orderBy(desc(trackers.createdAt))
    .limit(UNOPENED_LIST_SIZE);
}

type TrackerPerformance = { clicks: number | null; createdAt: Date; firstOpenedAt: Date | null };

function summarizePerformance(sent: TrackerPerformance[]) {
  const opened = sent.filter((tracker) => tracker.firstOpenedAt !== null);
  const clicked = sent.filter((tracker) => (tracker.clicks ?? 0) > 0);
  const total = sent.length;

  return {
    clickRate: total > 0 ? clicked.length / total : null,
    medianFirstOpenMs: findMedian(opened.map((tracker) => Number(tracker.firstOpenedAt) - tracker.createdAt.getTime())),
    openRate: total > 0 ? opened.length / total : null,
    trackedCount: total,
  };
}

export async function readOverview(database: Database, scope: AccountScope, now = new Date()) {
  const engagement = summarizeEngagement(database);
  const isOwned = isInScope(scope);
  const [recentTrackers, recentEvents] = await Promise.all([
    database
      .select({
        clicks: engagement.clicks,
        createdAt: trackers.createdAt,
        firstOpenedAt: engagement.firstOpenedAt,
        senderEmail: trackers.senderEmail,
      })
      .from(trackers)
      .leftJoin(engagement, eq(engagement.trackerId, trackers.id))
      .where(and(isOwned, gte(trackers.createdAt, new Date(now.getTime() - OVERVIEW_DAYS * DAY_MS)))),
    selectEvents(database, and(isOwned, isCounted), OVERVIEW_LIST_SIZE),
  ]);
  const senders = Array.from(new Set(recentTrackers.map((tracker) => tracker.senderEmail)));

  return {
    ...summarizePerformance(recentTrackers),
    accounts: senders
      .map((email) => ({ email, ...summarizePerformance(recentTrackers.filter((tracker) => tracker.senderEmail === email)) }))
      .sort((left, right) => right.trackedCount - left.trackedCount),
    recentEvents,
  };
}
