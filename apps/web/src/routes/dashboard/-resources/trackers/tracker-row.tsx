import { Button } from '@inkling/ui/button';
import { cn } from '@inkling/ui/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { type Tracker, removeTracker } from '../../../../queries/trackers';
import { AccountBadge } from '../../-components/account-badge';
import { RelativeTime } from '../../-components/relative-time';
import { formatRecipients } from '../../-utils/format';

export function TrackerRow({ tracker }: { tracker: Tracker }) {
  const queryClient = useQueryClient();
  const [isConfirming, setIsConfirming] = useState(false);
  const subject = tracker.subject ?? 'No subject';
  const deletion = useMutation({
    mutationFn: () => removeTracker({ data: { trackerId: tracker.id } }),
    onSuccess: () =>
      Promise.all([queryClient.invalidateQueries({ queryKey: ['trackers'] }), queryClient.invalidateQueries({ queryKey: ['attention'] })]),
  });

  if (isConfirming) {
    return (
      <tr>
        <td className="px-5 py-4" colSpan={6}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">Delete the tracker for “{subject}”?</p>
              <p className="mt-1 text-muted-foreground">
                Its opens and clicks are deleted too. This cannot be undone. The email itself is not affected, and its links keep working.
              </p>
              {deletion.isError ? (
                <p className="mt-1 text-destructive" role="alert">
                  This tracker could not be deleted. Please try again.
                </p>
              ) : null}
            </div>
            <div className="flex gap-2">
              <Button disabled={deletion.isPending} onClick={() => deletion.mutate()} variant="destructive">
                {deletion.isPending ? 'Deleting…' : 'Delete tracker'}
              </Button>
              <Button disabled={deletion.isPending} onClick={() => setIsConfirming(false)} variant="outline">
                Keep
              </Button>
            </div>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr>
      <td className="max-w-40 px-5 py-3 sm:max-w-xs">
        <p className="truncate font-semibold">{subject}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{formatRecipients(tracker.recipientEmails)}</p>
      </td>
      <td className="max-w-56 px-5 py-3">
        <AccountBadge email={tracker.senderEmail} />
      </td>
      <td className={cn('px-5 py-3 text-right font-semibold tabular-nums', tracker.opens === 0 && 'font-normal text-muted-foreground')}>
        {tracker.opens}
      </td>
      <td className={cn('px-5 py-3 text-right font-semibold tabular-nums', tracker.clicks === 0 && 'font-normal text-muted-foreground')}>
        {tracker.clicks}
      </td>
      <td className="px-5 py-3 text-right whitespace-nowrap">
        <RelativeTime date={tracker.createdAt} />
      </td>
      <td className="py-3 pr-5 text-right">
        <Button aria-label={`Delete the tracker for ${subject}`} onClick={() => setIsConfirming(true)} size="sm" variant="outline">
          Delete
        </Button>
      </td>
    </tr>
  );
}
