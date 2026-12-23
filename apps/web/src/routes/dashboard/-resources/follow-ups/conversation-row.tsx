import { Button } from '@inkling/ui/button';

import type { WaitingConversation } from '../../../../queries/mailboxes';
import { AccountBadge } from '../../-components/account-badge';
import { RelativeTime } from '../../-components/relative-time';
import { formatRecipients } from '../../-utils/format';
import { getGmailUrl } from '../../-utils/gmail-url';
import { useDismissal } from '../../-utils/use-dismissal';

export function ConversationRow({ conversation }: { conversation: WaitingConversation }) {
  const { mailboxId, sentAt, threadId } = conversation;
  const subject = conversation.subject ?? 'No subject';
  const person =
    conversation.direction === 'inbound'
      ? (conversation.fromName ?? conversation.fromEmail)
      : `To ${formatRecipients(conversation.toEmails)}`;
  const dismissal = useDismissal();

  return (
    <li className="px-5 py-3">
      <div className="flex items-center justify-between gap-4">
        <p className="truncate text-sm font-semibold">{person}</p>
        <RelativeTime date={sentAt} />
      </div>
      <a
        className="mt-0.5 block truncate text-sm hover:underline"
        href={getGmailUrl(conversation.mailboxEmail, threadId)}
        rel="noreferrer"
        target="_blank"
      >
        {subject}
      </a>
      {conversation.snippet ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{conversation.snippet}</p> : null}
      <div className="mt-2 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <AccountBadge email={conversation.mailboxEmail} />
        </div>
        <Button
          aria-label={`Dismiss ${subject}`}
          disabled={dismissal.isPending}
          onClick={() => dismissal.mutate({ mailboxId, threadId, through: sentAt })}
          size="sm"
          variant="outline"
        >
          Dismiss
        </Button>
      </div>
      {dismissal.isError ? (
        <p className="mt-2 text-sm" role="alert">
          This could not be dismissed. Please try again.
        </p>
      ) : null}
    </li>
  );
}
