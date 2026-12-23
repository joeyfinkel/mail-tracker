import type { trackerEvents } from '../db/schema';

type TrackerEvent = typeof trackerEvents.$inferSelect;

type Visit = {
  createdAt: Date;
  hasRecentEvent: boolean;
  isOwner: boolean;
  now: Date;
  referrer: string | null;
  type: TrackerEvent['type'];
  userAgent: string | null;
};

// Gmail loads the image in the sender's own compose window as soon as it is inserted.
const INSERTION_WINDOW_MS = 15_000;

const imageProxyPattern = /GoogleImageProxy|YahooMailProxy/i;
const scannerPattern =
  /bot\b|crawler|spider|scanner|headless|curl|wget|python|go-http-client|java\/|barracuda|mimecast|proofpoint|safelinks|urldefense/i;

export function categorizeClient(userAgent: string | null): TrackerEvent['clientCategory'] {
  if (!userAgent) {
    return 'unknown';
  }

  if (imageProxyPattern.test(userAgent)) {
    return 'image-proxy';
  }

  if (/iPhone|iPad|Android|Mobile/i.test(userAgent)) {
    return 'mobile';
  }

  return /Mozilla/i.test(userAgent) ? 'desktop' : 'unknown';
}

function isGmailPage(referrer: string | null) {
  return referrer !== null && URL.canParse(referrer) && new URL(referrer).hostname === 'mail.google.com';
}

/** Decides whether a visit is likely to be a recipient. This is a best guess: no signal proves a person read the message. */
export function classifyVisit(visit: Visit): TrackerEvent['classification'] {
  const isProxy = imageProxyPattern.test(visit.userAgent ?? '');

  if (!isProxy && (!visit.userAgent || scannerPattern.test(visit.userAgent))) {
    return 'scanner';
  }

  if (visit.isOwner) {
    return 'self';
  }

  // Gmail recipients load images through Google's proxy, so a direct load from Gmail is the sender's compose window.
  if (visit.type === 'open' && !isProxy && isGmailPage(visit.referrer)) {
    return 'self';
  }

  if (visit.type === 'open' && visit.now.getTime() - visit.createdAt.getTime() < INSERTION_WINDOW_MS) {
    return 'self';
  }

  return visit.hasRecentEvent ? 'duplicate' : 'counted';
}
