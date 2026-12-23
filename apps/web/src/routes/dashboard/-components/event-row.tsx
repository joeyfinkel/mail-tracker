import { MailOpen, MousePointerClick } from 'lucide-react';

import type { ActivityEvent } from '../../../queries/trackers';
import { formatRecipients } from '../-utils/format';
import { RelativeTime } from './relative-time';

const exclusionLabels: Record<ActivityEvent['classification'], string | null> = {
  counted: null,
  duplicate: 'Not counted: repeat',
  scanner: 'Not counted: likely a scanner',
  self: 'Not counted: likely you',
};

export function EventRow({ event }: { event: ActivityEvent }) {
  const Icon = event.type === 'open' ? MailOpen : MousePointerClick;
  const exclusion = exclusionLabels[event.classification];

  return (
    <li className="flex gap-4 p-5">
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
        <Icon aria-hidden="true" className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">
          {event.type === 'open' ? 'Opened: ' : 'Link clicked: '}
          <span className="font-medium">{event.subject ?? 'No subject'}</span>
        </p>
        <p className="mt-1 truncate text-sm text-muted-foreground">
          Sent to {formatRecipients(event.recipientEmails)}
          {event.linkUrl ? ` · ${event.linkUrl}` : null}
        </p>
        {exclusion ? <p className="mt-1 text-xs text-muted-foreground">{exclusion}</p> : null}
      </div>
      <RelativeTime date={event.occurredAt} />
    </li>
  );
}
