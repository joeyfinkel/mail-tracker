import { useId } from 'react';

type ResultsSectionProps = { children: React.ReactNode; count: number; hasMore: boolean; title: string };

export function ResultsSection({ children, count, hasMore, title }: ResultsSectionProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="@container min-w-0 rounded-xl border bg-background">
      <h2 className="flex items-center gap-2 border-b px-5 py-4 font-semibold" id={headingId}>
        {title}
        <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
          {count}
          {hasMore ? '+' : ''}
        </span>
      </h2>
      {children}
      {hasMore ? (
        <p className="border-t px-5 py-3 text-sm text-muted-foreground">
          Only the newest {count} are shown. Add a word or a date to narrow it down.
        </p>
      ) : null}
    </section>
  );
}
