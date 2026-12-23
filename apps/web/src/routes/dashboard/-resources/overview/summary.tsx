import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Clock3, Eye, MousePointerClick, Send } from 'lucide-react';

import { overviewQuery } from '../../../../queries/trackers';
import { useAccount } from '../../-utils/use-account';
import { formatDuration, formatRate, formatRecipients } from '../../-utils/format';
import { AccountBadge } from '../../-components/account-badge';
import { EmptyState } from '../../-components/empty-state';
import { EventRow } from '../../-components/event-row';
import { MetricCard } from '../../-components/metric-card';
import { RelativeTime } from '../../-components/relative-time';
import { AccountPerformance } from './account-performance';

export function OverviewSummary() {
  const { data: overview } = useSuspenseQuery(overviewQuery(useAccount()));

  return (
    <>
      <section aria-label="Mail performance, last 30 days" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard icon={Send} label="Tracked emails" value={String(overview.trackedCount)} />
        <MetricCard icon={Eye} label="Open rate" value={formatRate(overview.openRate)} />
        <MetricCard icon={MousePointerClick} label="Click rate" value={formatRate(overview.clickRate)} />
        <MetricCard icon={Clock3} label="Typical time to first open" value={formatDuration(overview.medianFirstOpenMs)} />
      </section>

      {overview.accounts.length > 1 ? <AccountPerformance accounts={overview.accounts} /> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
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

        <section className="self-start rounded-xl border bg-background p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">Not opened yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">Sent more than 3 days ago with no opens</p>
            </div>
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">{overview.quietCount}</span>
          </div>
          {overview.quietTrackers.length > 0 ? (
            <ul className="mt-5 space-y-4">
              {overview.quietTrackers.map((tracker) => (
                <li className="flex items-start gap-3" key={tracker.id}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{tracker.subject ?? 'No subject'}</p>
                    <p className="mt-0.5 mb-1.5 truncate text-xs text-muted-foreground">{formatRecipients(tracker.recipientEmails)}</p>
                    <AccountBadge email={tracker.senderEmail} />
                  </div>
                  <RelativeTime date={tracker.createdAt} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">Nothing is waiting.</p>
          )}
        </section>
      </div>
    </>
  );
}
