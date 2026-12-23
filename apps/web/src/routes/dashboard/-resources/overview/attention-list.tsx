import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';

import { attentionQuery } from '../../../../queries/attention';
import { EmptyState } from '../../-components/empty-state';
import { useAccount } from '../../-utils/use-account';
import { AttentionRow } from './attention-row';

export function AttentionList() {
  const { data: attention } = useSuspenseQuery(attentionQuery(useAccount()));

  return (
    <section aria-labelledby="attention-heading" className="@container min-w-0 rounded-xl border bg-background">
      <div className="flex items-center justify-between gap-4 border-b px-5 py-4">
        <h2 className="flex items-center gap-2 font-semibold" id="attention-heading">
          Needs attention
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">{attention.total}</span>
        </h2>
        <Link className="text-sm font-medium text-primary hover:underline" params={{ resource: 'followUps' }} to="/dashboard/$resource">
          All follow-ups
        </Link>
      </div>
      {attention.items.length > 0 ? (
        <ul className="divide-y">
          {attention.items.map((item) => (
            <AttentionRow item={item} key={item.id} />
          ))}
        </ul>
      ) : (
        <EmptyState title="You are all caught up">Unanswered mail and tracked emails nobody opened appear here.</EmptyState>
      )}
    </section>
  );
}
