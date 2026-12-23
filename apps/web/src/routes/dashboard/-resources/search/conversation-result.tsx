import { Inbox, Send } from 'lucide-react';

import type { SearchResults } from '../../../../queries/search';
import { AccountBadge } from '../../-components/account-badge';
import { RelativeTime } from '../../-components/relative-time';
import { formatRecipients } from '../../-utils/format';
import { getGmailUrl } from '../../-utils/gmail-url';

export function ConversationResult({ conversation }: { conversation: SearchResults['conversations'][number] }) {
  const { direction, fromEmail, fromName, mailboxEmail, sentAt, snippet, subject, threadId, toEmails } = conversation;
  const isInbound = direction === 'inbound';
  const Icon = isInbound ? Inbox : Send;

  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 @2xl:grid-cols-[2.25rem_minmax(0,1fr)_14rem_5.5rem]">
      <div className="grid size-9 place-items-center rounded-full bg-accent text-accent-foreground">
        <Icon aria-hidden="true" className="size-4" />
        <span className="sr-only">{isInbound ? 'Received' : 'Sent'}</span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{isInbound ? (fromName ?? fromEmail) : `To ${formatRecipients(toEmails)}`}</p>
        <a
          className="mt-0.5 block truncate text-sm hover:underline"
          href={getGmailUrl(mailboxEmail, threadId)}
          rel="noreferrer"
          target="_blank"
        >
          {subject ?? 'No subject'}
        </a>
        {snippet ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{snippet}</p> : null}
      </div>
      <div className="col-span-2 col-start-2 row-start-2 min-w-0 @2xl:col-span-1 @2xl:col-start-3 @2xl:row-start-1">
        <AccountBadge email={mailboxEmail} />
      </div>
      <div className="col-start-3 row-start-1 text-right @2xl:col-start-4">
        <RelativeTime date={sentAt} />
      </div>
    </li>
  );
}
