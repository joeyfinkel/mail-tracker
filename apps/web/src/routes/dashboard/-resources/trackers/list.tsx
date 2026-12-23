import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { trackersQuery } from '../../../../queries/trackers';
import { EmptyState } from '../../-components/empty-state';
import { LoadMore } from '../../-components/load-more';
import { useAccount } from '../../-utils/use-account';
import { TrackerRow } from './tracker-row';

export function TrackerList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(trackersQuery(useAccount()));
  const trackers = data.pages.flatMap((page) => page.items);

  return (
    <>
      <section aria-label="Tracked emails" className="overflow-x-auto rounded-xl border bg-background">
        {trackers.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b text-xs text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Account</th>
                <th className="px-5 py-3 text-right font-medium">Opens</th>
                <th className="px-5 py-3 text-right font-medium">Clicks</th>
                <th className="px-5 py-3 text-right font-medium">Created</th>
                <th className="py-3 pr-5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {trackers.map((tracker) => (
                <TrackerRow key={tracker.id} tracker={tracker} />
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
