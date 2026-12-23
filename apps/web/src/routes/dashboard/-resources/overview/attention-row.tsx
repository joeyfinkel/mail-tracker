import { Button } from '@inkling/ui/button';
import { cn } from '@inkling/ui/utils';
import { EyeOff, Hourglass, Reply } from 'lucide-react';

import type { Attention } from '../../../../queries/attention';
import { AccountBadge } from '../../-components/account-badge';
import { RelativeTime } from '../../-components/relative-time';
import { formatRecipients } from '../../-utils/format';
import { getGmailUrl } from '../../-utils/gmail-url';
import { useDismissal } from '../../-utils/use-dismissal';

type AttentionItem = Attention['items'][number];

function describeReason({ isUnopened, waitingFor }: AttentionItem) {
  if (waitingFor === 'owner') {
    return 'You owe a reply';
  }

  if (waitingFor === 'others') {
    return isUnopened ? 'No reply, not opened' : 'No reply yet';
  }

  return 'Not opened';
}

export function AttentionRow({ item }: { item: AttentionItem }) {
  const dismissal = useDismissal();
  const { account, conversation, since, waitingFor } = item;
  const subject = item.subject ?? 'No subject';
  const isMine = waitingFor === 'owner';
  const Icon = isMine ? Reply : waitingFor === 'others' ? Hourglass : EyeOff;

  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 @3xl:grid-cols-[2.25rem_minmax(0,1fr)_11rem_14rem_5.5rem_5.5rem]">
      <div
        className={cn(
          'grid size-9 place-items-center rounded-full bg-accent text-accent-foreground',
          isMine && 'bg-primary text-primary-foreground',
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">
          {waitingFor === 'owner' ? null : 'To '}
          {formatRecipients(item.people)}
        </p>
        {conversation && account ? (
          <a
            className="mt-0.5 block truncate text-sm hover:underline"
            href={getGmailUrl(account, conversation.threadId)}
            rel="noreferrer"
            target="_blank"
          >
            {subject}
          </a>
        ) : (
          <p className="mt-0.5 truncate text-sm">{subject}</p>
        )}
        {dismissal.isError ? (
          <p className="mt-1 text-sm text-destructive" role="alert">
            This could not be dismissed. Please try again.
          </p>
        ) : null}
      </div>
      <p
        className={cn(
          'col-start-2 row-start-2 text-sm text-muted-foreground @3xl:col-start-3 @3xl:row-start-1',
          isMine && 'font-semibold text-foreground',
        )}
      >
        {describeReason(item)}
      </p>
      <div className="col-start-2 row-start-3 min-w-0 @3xl:col-start-4 @3xl:row-start-1">
        <AccountBadge email={account} />
      </div>
      <div className="col-start-3 row-start-1 text-right @3xl:col-start-5">
        <RelativeTime date={since} />
      </div>
      <div className="col-start-3 row-start-3 text-right @3xl:col-start-6 @3xl:row-start-1">
        {conversation ? (
          <Button
            aria-label={`Dismiss ${subject}`}
            disabled={dismissal.isPending}
            onClick={() => dismissal.mutate({ ...conversation, through: since })}
            size="sm"
            variant="outline"
          >
            Dismiss
          </Button>
        ) : null}
      </div>
    </li>
  );
}
