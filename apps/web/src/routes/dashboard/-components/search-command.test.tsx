import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { accountsQuery } from '../../../queries/accounts';
import { type SearchResults, searchQuery } from '../../../queries/search';
import { createSeededQueryClient, renderPage } from '../../../test/render';
import { SearchCommand } from './search-command';

const results: SearchResults = {
  conversations: [
    {
      direction: 'inbound',
      fromEmail: 'maya@example.com',
      fromName: 'Maya Chen',
      mailboxEmail: 'me@example.com',
      sentAt: new Date(),
      snippet: null,
      subject: 'Contract details',
      threadId: 'thread-1',
      toEmails: ['me@example.com'],
    },
  ],
  hasMoreConversations: false,
  hasMoreTrackers: false,
  trackers: [],
};

beforeEach(() => {
  // jsdom has no layout or animations, which the list and the dialog ask about.
  Element.prototype.getAnimations = () => [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect() {}
      observe() {}
      unobserve() {}
    },
  );
});

afterEach(() => vi.unstubAllGlobals());

// jsdom does not show popovers, so what is inside the dialog counts as hidden.
async function openSearch() {
  await renderPage(
    <SearchCommand />,
    createSeededQueryClient([
      { data: ['me@example.com'], queryKey: accountsQuery.queryKey },
      { data: results, queryKey: searchQuery({ q: 'maya' }).queryKey },
    ]),
  );
  await screen.findByRole('button', { name: 'Search mail' });
  fireEvent.keyDown(document.body, { code: 'KeyK', ctrlKey: true, key: 'k' });

  return screen.findByRole('combobox', { hidden: true, name: 'Search mail' });
}

test('opens with the keyboard and finds mail while typing', async () => {
  const input = await openSearch();

  expect(screen.getByRole('option', { hidden: true, name: 'Settings' }).getAttribute('href')).toBe('/dashboard/settings');

  fireEvent.input(input, { target: { value: 'maya' } });

  const conversation = await screen.findByRole('option', { hidden: true, name: /Contract details/ });

  expect(conversation.getAttribute('href')).toBe('https://mail.google.com/mail/?authuser=me%40example.com#all/thread-1');
  expect(screen.getByRole('option', { hidden: true, name: /See all results/ }).getAttribute('href')).toBe('/dashboard/search?q=maya');
  expect(screen.queryByRole('option', { hidden: true, name: 'Settings' })).toBeNull();
});

test('closes after a choice', async () => {
  await openSearch();
  fireEvent.click(screen.getByRole('option', { hidden: true, name: 'Settings' }));

  await waitFor(() => expect(screen.queryByRole('combobox', { hidden: true, name: 'Search mail' })).toBeNull());
});
