import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { type ActivityEvent, type Overview, activityQuery, overviewQuery, trackersQuery } from '../../../queries/trackers';
import { createSeededQueryClient, renderPage } from '../../../test/render';
import { overviewPageConfig } from '../-resources/overview/config';
import { dashboardPageConfig } from './page-config';

const event: ActivityEvent = {
  id: 'event-1',
  classification: 'self',
  clientCategory: 'desktop',
  linkUrl: null,
  occurredAt: new Date(),
  recipientEmails: ['maya@example.com'],
  subject: 'Contract details',
  type: 'open',
};

const emptyOverview: Overview = {
  clickRate: null,
  medianFirstOpenMs: null,
  openRate: null,
  quietCount: 0,
  quietTrackers: [],
  recentEvents: [],
  trackedCount: 0,
};

function createPage(items: unknown[]) {
  return { pageParams: [null], pages: [{ items, nextCursor: null }] };
}

describe('dashboard pages', () => {
  test.each([
    ['activity', 'Activity'],
    ['followUps', 'Follow-ups'],
    ['trackers', 'Trackers'],
    ['settings', 'Settings'],
  ] as const)('keeps the %s heading while loading and after an error', async (resource, heading) => {
    const pending = await renderPage(dashboardPageConfig.getComponent({ resource, component: 'pendingComponent' }));

    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeDefined();
    expect(screen.getByRole('status').textContent).toBe('Loading…');
    pending.unmount();

    await renderPage(dashboardPageConfig.getComponent({ resource, component: 'errorComponent' }));

    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeDefined();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeDefined();
  });

  test('explains why an event was left out of the metrics', async () => {
    const queryClient = createSeededQueryClient([{ data: createPage([event]), queryKey: activityQuery.queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'activity' }), queryClient);

    expect(screen.getByText('Contract details')).toBeDefined();
    expect(screen.getByText('Not counted: likely you')).toBeDefined();
  });

  test('tells a new owner how to create a tracker', async () => {
    const queryClient = createSeededQueryClient([{ data: createPage([]), queryKey: trackersQuery.queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'trackers' }), queryClient);

    expect(screen.getByText('No trackers yet')).toBeDefined();
  });

  test('shows real overview numbers in labeled regions', async () => {
    const overview: Overview = { ...emptyOverview, clickRate: 0, openRate: 0.5, recentEvents: [event], trackedCount: 2 };
    const queryClient = createSeededQueryClient([{ data: overview, queryKey: overviewQuery.queryKey }]);

    await renderPage(overviewPageConfig.getComponent({ resource: 'overview' }), queryClient);

    expect(screen.getByRole('region', { name: /Mail performance/ }).textContent).toContain('50%');
    expect(screen.getByRole('heading', { name: 'Recent activity' })).toBeDefined();
    expect(screen.queryByText('Demo data')).toBeNull();
  });
});
