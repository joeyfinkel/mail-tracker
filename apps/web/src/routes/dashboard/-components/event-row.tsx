import { cn } from '@inkling/ui/utils';
import { MailOpen, MousePointerClick } from 'lucide-react';

import type { ActivityEvent } from '../../../queries/trackers';
import { formatRecipients } from '../-utils/format';
import { AccountBadge } from './account-badge';
import { RelativeTime } from './relative-time';

const exclusionLabels: Record<ActivityEvent['classification'], string | null> = {
  counted: null,
  duplicate: 'Not counted: repeat',
  scanner: 'Not counted: likely a scanner',
  self: 'Not counted: likely you',
};

/** Needs a parent with the `@container` class, which decides whether the account gets its own column. */
export function EventRow({ event }: { event: ActivityEvent }) {
  const Icon = event.type === 'open' ? MailOpen : MousePointerClick;
  const exclusion = exclusionLabels[event.classification];

  return (
    <li className="grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 @2xl:grid-cols-[2.25rem_minmax(0,1fr)_14rem_5.5rem]">
      <div
        className={cn(
          'grid size-9 place-items-center rounded-full bg-accent text-accent-foreground',
          event.type === 'click' && 'bg-primary text-primary-foreground',
          exclusion && 'bg-muted text-muted-foreground',
        )}
      >
        <Icon aria-hidden="true" className="size-4" />
      </div>
      <div className="min-w-0">
        <p className={cn('truncate text-sm font-semibold', exclusion && 'font-normal text-muted-foreground')}>
          {event.subject ?? 'No subject'}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {event.type === 'open' ? 'Opened' : 'Link clicked'} · {formatRecipients(event.recipientEmails)}
          {event.linkUrl ? ` · ${event.linkUrl}` : null}
        </p>
        {exclusion ? <p className="mt-0.5 text-xs text-muted-foreground">{exclusion}</p> : null}
      </div>
      <div className="col-span-2 col-start-2 row-start-2 min-w-0 @2xl:col-span-1 @2xl:col-start-3 @2xl:row-start-1">
        <AccountBadge email={event.senderEmail} />
      </div>
      <div className="col-start-3 row-start-1 text-right @2xl:col-start-4">
        <RelativeTime date={event.occurredAt} />
      </div>
    </li>
  );
}
