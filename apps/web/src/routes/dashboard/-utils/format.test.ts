import { describe, expect, test } from 'vitest';

import { formatRelativeTime } from '@inkling/ui/format-relative-time';

import { formatDuration, formatRate, formatRecipients } from './format';

const MINUTE = 60_000;

describe('dashboard formatting', () => {
  test.each([
    [null, '—'],
    [20_000, '<1m'],
    [34 * MINUTE, '34m'],
    [125 * MINUTE, '2h 5m'],
    [51 * 60 * MINUTE, '2d 3h'],
  ])('formats a duration of %s as %s', (duration, expected) => {
    expect(formatDuration(duration)).toBe(expected);
  });

  test('distinguishes no data from a zero rate', () => {
    expect(formatRate(null)).toBe('—');
    expect(formatRate(0)).toBe('0%');
  });

  test('summarizes several recipients', () => {
    expect(formatRecipients(['a@example.com', 'b@example.com', 'c@example.com'])).toBe('a@example.com +2');
  });

  test('uses the largest whole unit for relative time', () => {
    const now = new Date('2026-01-10T12:00:00Z');

    expect(formatRelativeTime(new Date('2026-01-10T11:59:50Z'), now)).toBe('just now');
    expect(formatRelativeTime(new Date('2026-01-10T09:30:00Z'), now)).toBe('2 hr. ago');
    expect(formatRelativeTime(new Date('2026-01-07T12:00:00Z'), now)).toBe('3 days ago');
  });
});
