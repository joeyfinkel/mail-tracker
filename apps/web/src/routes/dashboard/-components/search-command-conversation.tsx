import { CommandItem } from '@inkling/ui/command';
import { Inbox, Send } from 'lucide-react';

import type { SearchResults } from '../../../queries/search';
import { formatRecipients } from '../-utils/format';
import { getGmailUrl } from '../-utils/gmail-url';
import { AccountDot } from './account-dot';
import { RelativeTime } from './relative-time';

type SearchCommandConversationProps = { conversation: SearchResults['conversations'][number]; onSelect: () => void };

/** Opens the conversation in Gmail, in a new tab. */
export function SearchCommandConversation({ conversation, onSelect }: SearchCommandConversationProps) {
  const { direction, fromEmail, fromName, mailboxEmail, sentAt, subject, threadId, toEmails } = conversation;
  const isInbound = direction === 'inbound';
  const Icon = isInbound ? Inbox : Send;
  const title = subject ?? 'No subject';

  return (
    <CommandItem
      label={title}
      onSelect={onSelect}
      render={<a href={getGmailUrl(mailboxEmail, threadId)} rel="noreferrer" target="_blank" />}
      value={`${mailboxEmail}/${threadId}`}
    >
      <Icon aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="truncate">{isInbound ? (fromName ?? fromEmail) : `To ${formatRecipients(toEmails)}`}</span>
          <span aria-hidden="true">·</span>
          <AccountDot email={mailboxEmail} />
          <span className="truncate">{mailboxEmail}</span>
        </span>
      </span>
      <RelativeTime date={sentAt} />
    </CommandItem>
  );
}
