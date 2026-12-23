import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { trackersQuery } from '../../../../queries/trackers';
import { EmptyState } from '../../-components/empty-state';
import { LoadMore } from '../../-components/load-more';
import { useAccount } from '../../-utils/use-account';
import { TrackerTable } from './tracker-table';

export function TrackerList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(trackersQuery(useAccount()));
  const trackers = data.pages.flatMap((page) => page.items);

  return (
    <>
      <section aria-label="Tracked emails" className="relative overflow-x-auto rounded-xl border bg-background">
        {trackers.length > 0 ? (
          <TrackerTable trackers={trackers} />
        ) : (
          <EmptyState title="No trackers yet">Open a draft in Gmail and use the extension to insert your first tracker.</EmptyState>
        )}
      </section>
      <LoadMore hasNextPage={hasNextPage} isLoading={isFetchingNextPage} onLoadMore={() => void fetchNextPage()} />
    </>
  );
}
