import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { accountsQuery } from '../../../queries/accounts';
import { type Attention, attentionQuery } from '../../../queries/attention';
import { type Mailbox, type Waiting, mailboxesQuery, waitingQuery } from '../../../queries/mailboxes';
import { type SearchResults, searchQuery } from '../../../queries/search';
import { type ActivityEvent, type Overview, activityQuery, overviewQuery, trackersQuery } from '../../../queries/trackers';
import { createSeededQueryClient as createQueryClient, renderPage as renderWithClient } from '../../../test/render';
import { overviewPageConfig } from '../-resources/overview/config';
import { dashboardPageConfig } from './page-config';

const event: ActivityEvent = {
  id: 'event-1',
  classification: 'self',
  clientCategory: 'desktop',
  linkUrl: null,
  occurredAt: new Date(),
  recipientEmails: ['maya@example.com'],
  senderEmail: 'me@example.com',
  subject: 'Contract details',
  type: 'open',
};

const emptyOverview: Overview = {
  accounts: [],
  clickRate: null,
  medianFirstOpenMs: null,
  openRate: null,
  recentEvents: [],
  trackedCount: 0,
};

const mailbox: Mailbox = { id: 'mailbox-1', email: 'me@example.com', messageCount: 1200, status: 'current', syncedAt: new Date() };

const waiting: Waiting = {
  onOthers: { items: [], total: 0 },
  onOwner: {
    items: [
      {
        direction: 'inbound',
        fromEmail: 'maya@example.com',
        fromName: 'Maya Chen',
        mailboxEmail: 'me@example.com',
        mailboxId: 'mailbox-1',
        sentAt: new Date(),
        snippet: 'Can you sign this?',
        subject: 'Contract details',
        threadId: 'thread-1',
        toEmails: ['me@example.com'],
      },
    ],
    total: 1,
  },
};

const accounts = { data: ['me@example.com', 'work@example.com'], queryKey: accountsQuery.queryKey };

/** Every page needs the account list, which the dashboard route loads first. */
function createSeededQueryClient(entries: Parameters<typeof createQueryClient>[0]) {
  return createQueryClient([accounts, { data: { items: [], total: 0 }, queryKey: attentionQuery().queryKey }, ...entries]);
}

function renderPage(page: React.ReactNode, queryClient = createSeededQueryClient([]), path?: string) {
  return renderWithClient(page, queryClient, path);
}

function createPage(items: unknown[]) {
  return { pageParams: [null], pages: [{ items, nextCursor: null }] };
}

describe('dashboard pages', () => {
  test.each([
    ['activity', 'Activity'],
    ['followUps', 'Follow-ups'],
    ['trackers', 'Trackers'],
    ['search', 'Search'],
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
    const queryClient = createSeededQueryClient([{ data: createPage([event]), queryKey: activityQuery().queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'activity' }), queryClient);

    expect(screen.getByText('Contract details')).toBeDefined();
    expect(screen.getByText('Not counted: likely you')).toBeDefined();
  });

  test('tells a new owner how to create a tracker', async () => {
    const queryClient = createSeededQueryClient([{ data: createPage([]), queryKey: trackersQuery().queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'trackers' }), queryClient);

    expect(screen.getByText('No trackers yet')).toBeDefined();
  });

  test('shows real overview numbers in labeled regions', async () => {
    const overview: Overview = { ...emptyOverview, clickRate: 0, openRate: 0.5, recentEvents: [event], trackedCount: 2 };
    const queryClient = createSeededQueryClient([{ data: overview, queryKey: overviewQuery().queryKey }]);

    await renderPage(overviewPageConfig.getComponent({ resource: 'overview' }), queryClient);

    expect(screen.getByRole('region', { name: /Mail performance/ }).textContent).toContain('50%');
    expect(screen.getByRole('heading', { name: 'Recent activity' })).toBeDefined();
    expect(screen.queryByText('Demo data')).toBeNull();
  });

  test('links a waiting conversation to the right Gmail account', async () => {
    const queryClient = createSeededQueryClient([
      { data: [mailbox], queryKey: mailboxesQuery.queryKey },
      { data: waiting, queryKey: waitingQuery().queryKey },
    ]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'followUps' }), queryClient);

    expect(screen.getByRole('region', { name: 'Waiting for your reply' }).textContent).toContain('Maya Chen');
    expect(screen.getByRole('link', { name: 'Contract details' }).getAttribute('href')).toBe(
      'https://mail.google.com/mail/?authuser=me%40example.com#all/thread-1',
    );
    expect(screen.getByText('You are not waiting for anyone.')).toBeDefined();
  });

  test('sends an owner without a mailbox to Settings', async () => {
    const queryClient = createSeededQueryClient([
      { data: [], queryKey: mailboxesQuery.queryKey },
      { data: { ...waiting, onOwner: { items: [], total: 0 } }, queryKey: waitingQuery().queryKey },
    ]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'followUps' }), queryClient);

    expect(screen.getByRole('link', { name: 'Open Settings' }).getAttribute('href')).toBe('/dashboard/settings');
  });

  test('lists every connected account and offers to add another', async () => {
    const other = { ...mailbox, id: 'mailbox-2', email: 'work@example.com' };
    const queryClient = createSeededQueryClient([{ data: [mailbox, other], queryKey: mailboxesQuery.queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'settings' }), queryClient);

    expect(screen.getByText('me@example.com')).toBeDefined();
    expect(screen.getByText('work@example.com')).toBeDefined();
    expect(screen.getByRole('button', { name: 'Add another account' })).toBeDefined();
  });

  test('asks before disconnecting a mailbox', async () => {
    const queryClient = createSeededQueryClient([{ data: [mailbox], queryKey: mailboxesQuery.queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'settings' }), queryClient);
    fireEvent.click(screen.getByRole('button', { name: 'Disconnect me@example.com' }));

    expect(screen.getByText('Delete its imported mail from Inkling?')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(screen.getByRole('button', { name: 'Disconnect me@example.com' })).toBeDefined();
  });

  test('asks before deleting a tracker', async () => {
    const tracker = {
      id: 'tracker-1',
      clicks: 0,
      createdAt: new Date(),
      opens: 2,
      recipientEmails: ['maya@example.com'],
      senderEmail: 'me@example.com',
      subject: 'Contract details',
    };
    const queryClient = createSeededQueryClient([{ data: createPage([tracker]), queryKey: trackersQuery().queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'trackers' }), queryClient);
    fireEvent.click(screen.getByRole('button', { name: 'Delete the tracker for Contract details' }));

    expect(screen.getByRole('button', { name: 'Delete tracker' })).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(screen.getByRole('button', { name: 'Delete the tracker for Contract details' })).toBeDefined();
  });

  test('names the account of every event and tracker', async () => {
    const sent = { ...event, id: 'event-2', senderEmail: null };
    const queryClient = createSeededQueryClient([{ data: createPage([event, sent]), queryKey: activityQuery().queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'activity' }), queryClient);

    const [first, second] = screen.getAllByRole('listitem');

    expect(first?.textContent).toContain('Account: me@example.com');
    expect(second?.textContent).toContain('Unknown account');
  });

  test('reads the account filter from the URL', async () => {
    const queryClient = createSeededQueryClient([
      { data: createPage([event]), queryKey: activityQuery().queryKey },
      {
        data: createPage([{ ...event, senderEmail: 'work@example.com', subject: 'Work only' }]),
        queryKey: activityQuery('work@example.com').queryKey,
      },
    ]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'activity' }), queryClient, '/?account=work%40example.com');

    const filter = within(screen.getByRole('navigation', { name: 'Filter by account' }));

    expect(screen.getByText('Work only')).toBeDefined();
    expect(screen.queryByText('Contract details')).toBeNull();
    expect(filter.getByRole('link', { name: 'work@example.com' }).getAttribute('aria-current')).toBe('page');
    expect(filter.getByRole('link', { name: 'All accounts' }).getAttribute('aria-current')).toBeNull();
    expect(filter.getByRole('link', { name: 'me@example.com' }).getAttribute('href')).toBe('/?account=me%40example.com');
    expect(filter.getByRole('link', { name: 'All accounts' }).getAttribute('href')).toBe('/');
  });

  test('compares accounts only when there is more than one', async () => {
    const performance = { clickRate: 0, medianFirstOpenMs: null, openRate: 0.5, trackedCount: 2 };
    const overview: Overview = {
      ...emptyOverview,
      accounts: [
        { ...performance, email: 'me@example.com' },
        { ...performance, email: 'work@example.com' },
      ],
    };
    const queryClient = createSeededQueryClient([{ data: overview, queryKey: overviewQuery().queryKey }]);

    await renderPage(overviewPageConfig.getComponent({ resource: 'overview' }), queryClient);

    expect(within(screen.getByRole('region', { name: 'Performance by account' })).getAllByRole('row')).toHaveLength(3);
  });

  test('ranks what needs attention and says why', async () => {
    const attention: Attention = {
      items: [
        {
          account: 'me@example.com',
          conversation: { mailboxId: 'mailbox-1', threadId: 'thread-1' },
          id: '1',
          isUnopened: true,
          people: ['maya@example.com'],
          since: new Date(),
          subject: 'Proposal',
          waitingFor: 'others',
        },
      ],
      total: 1,
    };
    const queryClient = createSeededQueryClient([
      { data: emptyOverview, queryKey: overviewQuery().queryKey },
      { data: attention, queryKey: attentionQuery().queryKey },
    ]);

    await renderPage(overviewPageConfig.getComponent({ resource: 'overview' }), queryClient);

    const list = within(screen.getByRole('region', { name: /Needs attention/ }));

    expect(list.getByText('No reply, not opened')).toBeDefined();
    expect(list.getByText('me@example.com')).toBeDefined();
    expect(list.getByRole('link', { name: 'Proposal' }).getAttribute('href')).toContain('authuser=me%40example.com#all/thread-1');
    expect(list.getByRole('button', { name: 'Dismiss Proposal' })).toBeDefined();
  });

  test('fills the search form from the URL and shows what was found', async () => {
    const results: SearchResults = {
      conversations: waiting.onOwner.items,
      hasMoreConversations: true,
      hasMoreTrackers: false,
      trackers: [],
    };
    const queryClient = createSeededQueryClient([{ data: results, queryKey: searchQuery({ after: '2026-12-01', q: 'maya' }).queryKey }]);

    await renderPage(dashboardPageConfig.getComponent({ resource: 'search' }), queryClient, '/?q=maya&after=2026-12-01');

    expect(screen.getByRole<HTMLInputElement>('searchbox', { name: 'Person or subject' }).value).toBe('maya');
    expect(screen.getByLabelText<HTMLInputElement>('From').value).toBe('2026-12-01');
    expect(screen.getByRole('region', { name: /^Conversations ?1\+$/ }).textContent).toContain('Account: me@example.com');
  });
});
