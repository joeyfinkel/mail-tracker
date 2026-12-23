import { and, eq } from 'drizzle-orm';

import type { Database } from '../db/client';

import { trackers } from '../db/schema';

type DeleteTrackerInput = { ownerId: string; trackerId: string };

/** Deletes a tracker with its links and activity. The image in emails already sent still loads, but nothing is recorded. */
export async function deleteTracker(database: Database, { ownerId, trackerId }: DeleteTrackerInput) {
  await database.delete(trackers).where(and(eq(trackers.id, trackerId), eq(trackers.ownerId, ownerId)));
}
