import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Clock3, Eye, MousePointerClick, Send } from 'lucide-react';

import { overviewQuery } from '../../../../queries/trackers';
import { useAccount } from '../../-utils/use-account';
import { formatDuration, formatRate } from '../../-utils/format';
import { EmptyState } from '../../-components/empty-state';
import { EventRow } from '../../-components/event-row';
import { MetricCard } from '../../-components/metric-card';
import { AccountPerformance } from './account-performance';
import { AttentionList } from './attention-list';

export function OverviewSummary() {
  const { data: overview } = useSuspenseQuery(overviewQuery(useAccount()));

  return (
    <>
      <AttentionList />

      <section aria-label="Mail performance, last 30 days" className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <MetricCard icon={Send} label="Tracked emails" value={String(overview.trackedCount)} />
        <MetricCard icon={Eye} label="Open rate" value={formatRate(overview.openRate)} />
        <MetricCard icon={MousePointerClick} label="Click rate" value={formatRate(overview.clickRate)} />
        <MetricCard icon={Clock3} label="Typical time to first open" value={formatDuration(overview.medianFirstOpenMs)} />
      </section>

      {overview.accounts.length > 1 ? <AccountPerformance accounts={overview.accounts} /> : null}

      <section className="@container min-w-0 rounded-xl border bg-background">
        <div className="flex items-center justify-between border-b p-5">
          <h2 className="font-semibold">Recent activity</h2>
          <Link className="text-sm font-medium text-primary hover:underline" params={{ resource: 'activity' }} to="/dashboard/$resource">
            View all
          </Link>
        </div>
        {overview.recentEvents.length > 0 ? (
          <ul className="divide-y">
            {overview.recentEvents.map((event) => (
              <EventRow event={event} key={event.id} />
            ))}
          </ul>
        ) : (
          <EmptyState title="No activity yet">Opens and clicks appear here after you send an email with a tracker.</EmptyState>
        )}
      </section>
    </>
  );
}
