import type { LucideIcon } from 'lucide-react';

export function MetricCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <article className="rounded-xl border bg-background p-4 md:p-5">
      <div className="grid size-8 place-items-center rounded-lg md:size-9 bg-accent text-accent-foreground">
        <Icon aria-hidden="true" className="size-4" />
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-[-0.03em] md:mt-5 md:text-3xl">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </article>
  );
}
