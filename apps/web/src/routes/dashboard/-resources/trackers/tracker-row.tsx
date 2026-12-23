import { Button } from '@inkling/ui/button';
import { cn } from '@inkling/ui/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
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
      <tr className="max-sm:block">
        <td className="px-5 py-4 max-sm:block max-sm:px-4" colSpan={6}>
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
    <tr className="max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_3rem_3rem_2rem] max-sm:gap-x-2 max-sm:px-4 max-sm:items-center max-sm:gap-y-2 max-sm:py-3">
      <td className="max-w-xs px-5 py-3 max-sm:p-0">
        <p className="truncate font-semibold">{subject}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{formatRecipients(tracker.recipientEmails)}</p>
      </td>
      <td className="max-w-56 px-5 py-3 max-sm:col-start-1 max-sm:row-start-2 max-sm:p-0">
        <AccountBadge email={tracker.senderEmail} />
      </td>
      <td
        className={cn(
          'px-5 py-3 text-right font-semibold tabular-nums max-sm:p-0',
          tracker.opens === 0 && 'font-normal text-muted-foreground',
        )}
      >
        {tracker.opens}
      </td>
      <td
        className={cn(
          'px-5 py-3 text-right font-semibold tabular-nums max-sm:p-0',
          tracker.clicks === 0 && 'font-normal text-muted-foreground',
        )}
      >
        {tracker.clicks}
      </td>
      <td className="px-5 py-3 text-right whitespace-nowrap max-sm:col-span-3 max-sm:col-start-2 max-sm:row-start-2 max-sm:p-0">
        <RelativeTime date={tracker.createdAt} />
      </td>
      <td className="py-3 pr-5 text-right max-sm:p-0">
        <Button
          aria-label={`Delete the tracker for ${subject}`}
          className="max-sm:w-8 max-sm:px-0!"
          onClick={() => setIsConfirming(true)}
          size="sm"
          variant="outline"
        >
          <Trash2 aria-hidden="true" className="sm:hidden" />
          <span className="max-sm:hidden">Delete</span>
        </Button>
      </td>
    </tr>
  );
}
