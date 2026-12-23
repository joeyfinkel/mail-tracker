import { Button } from '@inkling/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { type Tracker, removeTracker } from '../../../../queries/trackers';
import { RelativeTime } from '../../-components/relative-time';
import { formatRecipients } from '../../-utils/format';

export function TrackerRow({ tracker }: { tracker: Tracker }) {
  const queryClient = useQueryClient();
  const [isConfirming, setIsConfirming] = useState(false);
  const subject = tracker.subject ?? 'No subject';
  const deletion = useMutation({
    mutationFn: () => removeTracker({ data: { trackerId: tracker.id } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['trackers'] }),
  });

  if (isConfirming) {
    return (
      <tr>
        <td className="px-5 py-4" colSpan={5}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">Delete the tracker for “{subject}”?</p>
              <p className="mt-1 text-muted-foreground">
                Its opens and clicks are deleted too. This cannot be undone. The email itself is not affected.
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
      <td className="px-5 py-4">
        <p className="font-medium">{subject}</p>
        <p className="mt-1 text-muted-foreground">{formatRecipients(tracker.recipientEmails)}</p>
      </td>
      <td className="px-5 py-4 text-right tabular-nums">{tracker.opens}</td>
      <td className="px-5 py-4 text-right tabular-nums">{tracker.clicks}</td>
      <td className="px-5 py-4 text-right">
        <RelativeTime date={tracker.createdAt} />
      </td>
      <td className="py-4 pr-5 text-right">
        <Button aria-label={`Delete the tracker for ${subject}`} onClick={() => setIsConfirming(true)} size="sm" variant="outline">
          Delete
        </Button>
      </td>
    </tr>
  );
}
