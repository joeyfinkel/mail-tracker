import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { trackersQuery } from '../../../../queries/trackers';
import { EmptyState } from '../../-components/empty-state';
import { LoadMore } from '../../-components/load-more';
import { RelativeTime } from '../../-components/relative-time';
import { formatRecipients } from '../../-utils/format';

export function TrackerList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(trackersQuery);
  const trackers = data.pages.flatMap((page) => page.items);

  return (
    <>
      <section aria-label="Tracked emails" className="overflow-x-auto rounded-xl border bg-background">
        {trackers.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 text-right font-medium">Opens</th>
                <th className="px-5 py-3 text-right font-medium">Clicks</th>
                <th className="px-5 py-3 text-right font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {trackers.map((tracker) => (
                <tr key={tracker.id}>
                  <td className="px-5 py-4">
                    <p className="font-medium">{tracker.subject ?? 'No subject'}</p>
                    <p className="mt-1 text-muted-foreground">{formatRecipients(tracker.recipientEmails)}</p>
                  </td>
                  <td className="px-5 py-4 text-right tabular-nums">{tracker.opens}</td>
                  <td className="px-5 py-4 text-right tabular-nums">{tracker.clicks}</td>
                  <td className="px-5 py-4 text-right">
                    <RelativeTime date={tracker.createdAt} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="No trackers yet">Open a draft in Gmail and use the extension to insert your first tracker.</EmptyState>
        )}
      </section>
      <LoadMore hasNextPage={hasNextPage} isLoading={isFetchingNextPage} onLoadMore={() => void fetchNextPage()} />
    </>
  );
}
