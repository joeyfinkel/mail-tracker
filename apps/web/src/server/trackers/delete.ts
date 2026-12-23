import { and, eq, exists, not } from 'drizzle-orm';

import type { Database } from '../db/client';

import { trackerEvents, trackerLinks, trackers } from '../db/schema';

type DeleteTrackerInput = { ownerId: string; trackerId: string };

/**
 * Deletes a tracker with its activity. Emails already sent keep working: the image still loads and links still lead
 * to their pages, but nothing is recorded. For that, only the addresses of the links are kept.
 */
export async function deleteTracker(database: Database, { ownerId, trackerId }: DeleteTrackerInput) {
  const isTracker = and(eq(trackers.id, trackerId), eq(trackers.ownerId, ownerId));
  const isOwned = exists(database.select({ id: trackers.id }).from(trackers).where(isTracker));
  const hasLinks = exists(database.select({ id: trackerLinks.id }).from(trackerLinks).where(eq(trackerLinks.trackerId, trackers.id)));

  await database.batch([
    database.delete(trackerEvents).where(and(eq(trackerEvents.trackerId, trackerId), isOwned)),
    database.delete(trackers).where(and(isTracker, not(hasLinks))),
    database
      .update(trackers)
      .set({ deletedAt: new Date(), recipientEmails: [], senderEmail: null, subject: null, threadId: null })
      .where(isTracker),
  ]);
}
