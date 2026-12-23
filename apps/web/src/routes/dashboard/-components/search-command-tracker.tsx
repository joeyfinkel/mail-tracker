import { CommandItem } from '@inkling/ui/command';
import { Link } from '@tanstack/react-router';
import { AtSign } from 'lucide-react';

import type { SearchResults } from '../../../queries/search';
import { formatRecipients } from '../-utils/format';
import { useAccount } from '../-utils/use-account';
import { AccountDot } from './account-dot';

type SearchCommandTrackerProps = { onSelect: () => void; q: string; tracker: SearchResults['trackers'][number] };

/** Opens the full results, which list the tracked email with its details. */
export function SearchCommandTracker({ onSelect, q, tracker }: SearchCommandTrackerProps) {
  const account = useAccount();
  const title = tracker.subject ?? 'No subject';

  return (
    <CommandItem
      label={title}
      onSelect={onSelect}
      render={<Link params={{ resource: 'search' }} search={{ account, q }} to="/dashboard/$resource" />}
      value={tracker.id}
    >
      <AtSign aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="truncate">To {formatRecipients(tracker.recipientEmails)}</span>
          <span aria-hidden="true">·</span>
          <AccountDot email={tracker.senderEmail} />
          <span className="truncate">{tracker.senderEmail ?? 'Unknown account'}</span>
        </span>
      </span>
      <span className="shrink-0 text-xs text-muted-foreground">
        {tracker.opens} {tracker.opens === 1 ? 'open' : 'opens'}
      </span>
    </CommandItem>
  );
}
