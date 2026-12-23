import { EmptyState } from './empty-state';

export function ResourcePlaceholder() {
  return (
    <div className="rounded-xl border border-dashed bg-background">
      <EmptyState title="Not available yet">
        This page needs a connected mailbox, which is the next part of Mail Tracker to be built.
      </EmptyState>
    </div>
  );
}
