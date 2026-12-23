import { useSuspenseQuery } from '@tanstack/react-query';

import { searchQuery } from '../../../../queries/search';
import { EmptyState } from '../../-components/empty-state';
import { useAccount } from '../../-utils/use-account';
import { useCriteria } from '../../-utils/use-criteria';
import { TrackerTable } from '../trackers/tracker-table';
import { ConversationResult } from './conversation-result';
import { ResultsSection } from './results-section';

export function SearchResultsList() {
  const account = useAccount();
  const { data: results } = useSuspenseQuery(searchQuery({ account, ...useCriteria() }));

  if (!results) {
    return null;
  }

  const { conversations, hasMoreConversations, hasMoreTrackers, trackers } = results;

  if (conversations.length === 0 && trackers.length === 0) {
    return (
      <div className="rounded-xl border bg-background">
        <EmptyState title="Nothing found">
          Try fewer words or a wider date range{account ? ', or search all accounts' : ''}. Mail is available from 90 days before you
          connected an account.
        </EmptyState>
      </div>
    );
  }

  return (
    <>
      {conversations.length > 0 ? (
        <ResultsSection count={conversations.length} hasMore={hasMoreConversations} title="Conversations">
          <ul className="divide-y">
            {conversations.map((conversation) => (
              <ConversationResult conversation={conversation} key={`${conversation.mailboxEmail}/${conversation.threadId}`} />
            ))}
          </ul>
        </ResultsSection>
      ) : null}
      {trackers.length > 0 ? (
        <ResultsSection count={trackers.length} hasMore={hasMoreTrackers} title="Tracked emails">
          <div className="relative overflow-x-auto">
            <TrackerTable trackers={trackers} />
          </div>
        </ResultsSection>
      ) : null}
    </>
  );
}
