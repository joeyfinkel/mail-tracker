import { useId } from 'react';

import type { Waiting } from '../../../../queries/mailboxes';
import { ConversationRow } from './conversation-row';

type ConversationListProps = {
  description: string;
  emptyText: string;
  title: string;
  waiting: Waiting['onOwner'];
};

export function ConversationList({ description, emptyText, title, waiting }: ConversationListProps) {
  const headingId = useId();
  const { items, total } = waiting;

  return (
    <section aria-labelledby={headingId} className="min-w-0 self-start rounded-xl border bg-background">
      <div className="flex items-start justify-between gap-4 border-b p-5">
        <div>
          <h2 className="font-semibold" id={headingId}>
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
        <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">{total}</span>
      </div>
      {items.length > 0 ? (
        <ul className="divide-y">
          {items.map((conversation) => (
            <ConversationRow conversation={conversation} key={`${conversation.mailboxId}/${conversation.threadId}`} />
          ))}
        </ul>
      ) : (
        <p className="p-5 text-sm text-muted-foreground">{emptyText}</p>
      )}
      {total > items.length ? (
        <p className="border-t p-5 text-sm text-muted-foreground">
          Showing {items.length} of {total}. Dismiss some to see the rest.
        </p>
      ) : null}
    </section>
  );
}
