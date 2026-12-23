import { Command, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandList, CommandStatus } from '@inkling/ui/command';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { useState } from 'react';

import { searchQuery } from '../../../queries/search';
import { resourceIcons } from '../-utils/resource-icons';
import { useAccount } from '../-utils/use-account';
import { useDebouncedValue } from '../-utils/use-debounced-value';
import { SearchCommandConversation } from './search-command-conversation';
import { SearchCommandTracker } from './search-command-tracker';

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 200;
const CONVERSATION_LIMIT = 6;
const TRACKER_LIMIT = 3;

const pages = [
  { label: 'Overview', resource: 'overview', to: '/dashboard' },
  { label: 'Activity', resource: 'activity', to: '/dashboard/activity' },
  { label: 'Follow-ups', resource: 'followUps', to: '/dashboard/followUps' },
  { label: 'Trackers', resource: 'trackers', to: '/dashboard/trackers' },
  { label: 'Settings', resource: 'settings', to: '/dashboard/settings' },
] satisfies Array<{ label: string; resource: keyof typeof resourceIcons; to: string }>;

/** Searches mail while typing. The full search page adds dates and longer lists. */
export function SearchCommandMenu({ onClose }: { onClose: () => void }) {
  const account = useAccount();
  const [text, setText] = useState('');
  const q = text.trim();
  const debouncedQ = useDebouncedValue(q, DEBOUNCE_MS);
  const isSearching = q.length >= MIN_QUERY_LENGTH;
  const { data, isError, isFetching } = useQuery({
    ...searchQuery({ account, q: debouncedQ }),
    enabled: isSearching && debouncedQ.length >= MIN_QUERY_LENGTH,
    placeholderData: keepPreviousData,
  });
  const isLoading = isSearching && (isFetching || q !== debouncedQ);
  const conversations = isSearching ? (data?.conversations.slice(0, CONVERSATION_LIMIT) ?? []) : [];
  const trackers = isSearching ? (data?.trackers.slice(0, TRACKER_LIMIT) ?? []) : [];
  const matchingPages = pages.filter(({ label }) => label.toLowerCase().startsWith(q.toLowerCase()));

  const status = isLoading ? 'loading' : isSearching && isError ? 'error' : 'idle';

  function describeStatus() {
    if (!isSearching) {
      return null;
    }

    if (status === 'loading') {
      return 'Searching…';
    }

    if (status === 'error') {
      return 'Search failed. Try again in a moment.';
    }

    return conversations.length + trackers.length === 0 ? 'No mail found.' : null;
  }

  return (
    <Command filter={false} onQueryChange={(query) => setText(query)} query={text} status={status}>
      <CommandInput aria-label="Search mail" maxLength={200} placeholder={account ? `Search ${account}` : 'Person, subject or page'} />
      <CommandList>
        {matchingPages.length > 0 ? (
          <CommandGroup>
            <CommandGroupLabel>Go to</CommandGroupLabel>
            {matchingPages.map(({ label, resource, to }) => {
              const Icon = resourceIcons[resource];

              return (
                <CommandItem key={to} label={label} onSelect={onClose} render={<Link to={to} />} value={to}>
                  <Icon aria-hidden="true" />
                  {label}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ) : null}
        {q ? (
          <CommandGroup>
            <CommandItem
              label={`See all results for ${q}`}
              onSelect={onClose}
              render={<Link params={{ resource: 'search' }} search={{ account, q }} to="/dashboard/$resource" />}
              value="all-results"
            >
              <Search aria-hidden="true" />
              <span className="truncate">See all results for “{q}”</span>
            </CommandItem>
          </CommandGroup>
        ) : null}
        {conversations.length > 0 ? (
          <CommandGroup>
            <CommandGroupLabel>Conversations</CommandGroupLabel>
            {conversations.map((conversation) => (
              <SearchCommandConversation
                conversation={conversation}
                key={`${conversation.mailboxEmail}/${conversation.threadId}`}
                onSelect={onClose}
              />
            ))}
          </CommandGroup>
        ) : null}
        {trackers.length > 0 ? (
          <CommandGroup>
            <CommandGroupLabel>Tracked emails</CommandGroupLabel>
            {trackers.map((tracker) => (
              <SearchCommandTracker key={tracker.id} onSelect={onClose} q={q} tracker={tracker} />
            ))}
          </CommandGroup>
        ) : null}
      </CommandList>
      <CommandStatus>{describeStatus()}</CommandStatus>
    </Command>
  );
}
