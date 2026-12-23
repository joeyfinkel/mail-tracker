import { and, eq, gt, isNull } from 'drizzle-orm';

import { findSession } from '../auth/session';

import type { Database } from '../db/client';

import { trackerEvents, trackerLinks, trackers } from '../db/schema';

import { categorizeClient, classifyVisit } from './classify';

const DUPLICATE_WINDOW_MS = 30_000;

type VisitedTracker = {
  createdAt: Date;
  linkId: string | null;
  trackerId: string;
};

async function recordEvent(database: Database, request: Request, tracker: VisitedTracker, now: Date) {
  const type = tracker.linkId ? 'click' : 'open';
  const userAgent = request.headers.get('user-agent');
  const [recentEvent] = await database
    .select({ id: trackerEvents.id })
    .from(trackerEvents)
    .where(
      and(
        eq(trackerEvents.trackerId, tracker.trackerId),
        eq(trackerEvents.type, type),
        eq(trackerEvents.classification, 'counted'),
        tracker.linkId ? eq(trackerEvents.linkId, tracker.linkId) : isNull(trackerEvents.linkId),
        gt(trackerEvents.occurredAt, new Date(now.getTime() - DUPLICATE_WINDOW_MS)),
      ),
    )
    .limit(1);

  await database.insert(trackerEvents).values({
    id: crypto.randomUUID(),
    trackerId: tracker.trackerId,
    linkId: tracker.linkId,
    type,
    classification: classifyVisit({
      createdAt: tracker.createdAt,
      hasRecentEvent: Boolean(recentEvent),
      isOwner: (await findSession(database, request, now)) !== null,
      now,
      referrer: request.headers.get('referer'),
      type,
      userAgent,
    }),
    clientCategory: categorizeClient(userAgent),
    occurredAt: now,
  });
}

export async function recordOpen(database: Database, publicToken: string, request: Request, now = new Date()) {
  const [tracker] = await database
    .select({ createdAt: trackers.createdAt, trackerId: trackers.id })
    .from(trackers)
    .where(and(eq(trackers.publicToken, publicToken), isNull(trackers.deletedAt)));

  if (tracker) {
    await recordEvent(database, request, { ...tracker, linkId: null }, now);
  }
}

/** Records the click and returns its destination, or null when the token is unknown. */
export async function recordClick(database: Database, publicToken: string, request: Request, now = new Date()) {
  const [link] = await database
    .select({
      createdAt: trackers.createdAt,
      deletedAt: trackers.deletedAt,
      linkId: trackerLinks.id,
      trackerId: trackers.id,
      url: trackerLinks.url,
    })
    .from(trackerLinks)
    .innerJoin(trackers, eq(trackers.id, trackerLinks.trackerId))
    .where(eq(trackerLinks.publicToken, publicToken));

  if (!link) {
    return null;
  }

  if (link.deletedAt) {
    return link.url;
  }

  try {
    await recordEvent(database, request, link, now);
  } catch (error) {
    // The recipient should still reach the page when tracking fails.
    console.error('Recording a click failed', error instanceof Error ? error.message : 'unknown error');
  }

  return link.url;
}
