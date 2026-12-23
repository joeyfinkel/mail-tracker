import { z } from 'zod';

import { createToken } from '../auth/crypto';

import type { Database } from '../db/client';

import { trackerLinks, trackers } from '../db/schema';

const linkUrl = z.url({ protocol: /^https?$/ }).max(2048);

/** Gmail's conversation IDs are hexadecimal. */
export const threadIdSchema = z.string().regex(/^[\da-f]{1,32}$/);

export const createTrackerSchema = z.object({
  links: z.array(linkUrl).max(20).default([]),
  recipientEmails: z.array(z.email().toLowerCase()).min(1).max(100),
  senderEmail: z.email().toLowerCase().optional(),
  subject: z.string().trim().max(998).optional(),
  threadId: threadIdSchema.optional(),
});

type CreateTrackerInput = {
  appOrigin: string;
  now?: Date;
  ownerId: string;
  tracker: z.output<typeof createTrackerSchema>;
};

export async function createTracker(database: Database, { appOrigin, now = new Date(), ownerId, tracker }: CreateTrackerInput) {
  const trackerId = crypto.randomUUID();
  const publicToken = createToken();
  const links = Array.from(new Set(tracker.links), (url) => ({
    id: crypto.randomUUID(),
    trackerId,
    publicToken: createToken(),
    url,
  }));
  const insertTracker = database.insert(trackers).values({
    id: trackerId,
    ownerId,
    publicToken,
    senderEmail: tracker.senderEmail ?? null,
    subject: tracker.subject || null,
    threadId: tracker.threadId ?? null,
    recipientEmails: Array.from(new Set(tracker.recipientEmails)),
    createdAt: now,
  });

  // One batch is one transaction, so a tracker never exists without its links.
  await database.batch([insertTracker, ...links.map((link) => database.insert(trackerLinks).values(link))]);

  return {
    links: links.map((link) => ({ url: link.url, trackedUrl: `${appOrigin}/t/${link.publicToken}/click` })),
    pixelUrl: `${appOrigin}/t/${publicToken}/pixel.gif`,
    trackerId,
  };
}
