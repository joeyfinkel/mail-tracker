import { describe, expect, test } from 'vitest';

import { categorizeClient, classifyVisit } from './classify';

const browser = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/140.0 Safari/537.36';
const gmailProxy = 'Mozilla/5.0 (Windows NT 5.1; rv:11.0) Gecko Firefox/11.0 (via ggpht.com GoogleImageProxy)';
const createdAt = new Date('2026-01-01T00:00:00Z');
const visit = {
  createdAt,
  hasRecentEvent: false,
  isOwner: false,
  now: new Date('2026-01-01T01:00:00Z'),
  referrer: null,
  type: 'open',
  userAgent: browser,
} as const;

describe('visit classification', () => {
  test.each([
    ['a browser', {}, 'counted'],
    ["Gmail's image proxy", { userAgent: gmailProxy }, 'counted'],
    ['a missing user agent', { userAgent: null }, 'scanner'],
    ['a scripted client', { userAgent: 'python-requests/2.32' }, 'scanner'],
    ['the signed-in owner', { isOwner: true }, 'self'],
    ["the sender's Gmail compose window", { referrer: 'https://mail.google.com/' }, 'self'],
    ['a load right after insertion', { now: new Date(createdAt.getTime() + 5_000) }, 'self'],
    ['a click from Gmail on the web', { referrer: 'https://mail.google.com/', type: 'click' }, 'counted'],
    ['a repeat visit', { hasRecentEvent: true }, 'duplicate'],
  ] as const)('labels %s', (_case, changes, expected) => {
    expect(classifyVisit({ ...visit, ...changes })).toBe(expected);
  });

  test('categorizes clients without keeping the user agent', () => {
    expect(categorizeClient(gmailProxy)).toBe('image-proxy');
    expect(categorizeClient(browser)).toBe('desktop');
    expect(categorizeClient('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)')).toBe('mobile');
    expect(categorizeClient(null)).toBe('unknown');
  });
});
