import { describe, expect, test } from 'vitest';

import { normalizeMessage, parseAddresses } from './normalize';

function createMessage(headers: Record<string, string> = {}, labelIds = ['INBOX']) {
  const all = { From: 'Maya Chen <maya@example.com>', To: 'me@example.com', Subject: 'Contract', ...headers };

  return {
    id: 'm1',
    threadId: 't1',
    internalDate: 1_000,
    labelIds,
    snippet: 'It&#39;s ready &amp; signed',
    payload: { headers: Object.entries(all).map(([name, value]) => ({ name, value })) },
  };
}

describe('parseAddresses', () => {
  test('keeps commas inside quoted names', () => {
    expect(parseAddresses('"Chen, Maya" <Maya@Example.com>, theo@example.com')).toEqual([
      { email: 'maya@example.com', name: 'Chen, Maya' },
      { email: 'theo@example.com', name: null },
    ]);
  });

  test('ignores entries without an address', () => {
    expect(parseAddresses('undisclosed-recipients:;')).toEqual([]);
  });
});

describe('normalizeMessage', () => {
  test('reads a personal message', () => {
    expect(normalizeMessage(createMessage(), 'me@example.com')).toMatchObject({
      direction: 'inbound',
      expectsReply: true,
      fromEmail: 'maya@example.com',
      fromName: 'Maya Chen',
      isAutomated: false,
      snippet: "It's ready & signed",
    });
  });

  test.each(['DRAFT', 'SPAM', 'TRASH', 'CHAT'])('leaves out %s', (label) => {
    expect(normalizeMessage(createMessage({}, [label]), 'me@example.com')).toBeNull();
  });

  test.each([
    ['a mailing list', { 'List-Unsubscribe': '<https://example.com>' }, ['INBOX']],
    ['an auto-reply', { 'Auto-Submitted': 'auto-replied' }, ['INBOX']],
    ['bulk mail', { Precedence: 'bulk' }, ['INBOX']],
    ['a no-reply sender', { From: 'no-reply@example.com' }, ['INBOX']],
    ['a Gmail category', {}, ['INBOX', 'CATEGORY_UPDATES']],
  ])('treats %s as automated', (_case, headers, labels) => {
    expect(normalizeMessage(createMessage(headers, labels), 'me@example.com')).toMatchObject({ expectsReply: false, isAutomated: true });
  });

  test.each([
    ['a copy', { To: 'theo@example.com', Cc: 'me@example.com' }, ['INBOX'], false],
    ['an alias', { To: 'alias@example.com' }, ['INBOX'], true],
    ['a sent message', { From: 'me@example.com', To: 'maya@example.com' }, ['SENT'], true],
    ['a note to self', { From: 'me@example.com', To: 'me@example.com' }, ['SENT', 'INBOX'], false],
  ])('decides whether %s expects a reply', (_case, headers, labels, expected) => {
    expect(normalizeMessage(createMessage(headers, labels), 'me@example.com')?.expectsReply).toBe(expected);
  });
});
