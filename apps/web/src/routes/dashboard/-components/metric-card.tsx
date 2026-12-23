import type { LucideIcon } from 'lucide-react';

export function MetricCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <article className="rounded-xl border bg-background p-5">
      <div className="grid size-9 place-items-center rounded-lg bg-accent text-accent-foreground">
        <Icon aria-hidden="true" className="size-4" />
      </div>
      <p className="mt-5 text-3xl font-extrabold tracking-[-0.03em]">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </article>
  );
}
