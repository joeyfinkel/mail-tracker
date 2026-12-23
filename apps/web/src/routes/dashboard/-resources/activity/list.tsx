import { useSuspenseInfiniteQuery } from '@tanstack/react-query';

import { activityQuery } from '../../../../queries/trackers';
import { EmptyState } from '../../-components/empty-state';
import { EventRow } from '../../-components/event-row';
import { LoadMore } from '../../-components/load-more';
import { useAccount } from '../../-utils/use-account';

export function ActivityList() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useSuspenseInfiniteQuery(activityQuery(useAccount()));
  const events = data.pages.flatMap((page) => page.items);

  return (
    <>
      <section aria-label="Tracker activity" className="@container rounded-xl border bg-background">
        {events.length > 0 ? (
          <ul className="divide-y">
            {events.map((event) => (
              <EventRow event={event} key={event.id} />
            ))}
          </ul>
        ) : (
          <EmptyState title="No activity yet">Opens and clicks appear here after you send an email with a tracker.</EmptyState>
        )}
      </section>
      <LoadMore hasNextPage={hasNextPage} isLoading={isFetchingNextPage} onLoadMore={() => void fetchNextPage()} />
    </>
  );
}
