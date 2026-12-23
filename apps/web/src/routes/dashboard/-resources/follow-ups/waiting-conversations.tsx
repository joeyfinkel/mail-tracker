import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';

import { mailboxesQuery, waitingQuery } from '../../../../queries/mailboxes';
import { EmptyState } from '../../-components/empty-state';
import { useAccount } from '../../-utils/use-account';
import { ConversationList } from './conversation-list';

export function WaitingConversations() {
  const account = useAccount();
  const { data: mailboxes } = useSuspenseQuery(mailboxesQuery);
  const { data: waiting } = useSuspenseQuery(waitingQuery(account));

  if (mailboxes.length === 0) {
    return (
      <div className="rounded-xl border bg-background">
        <EmptyState title="Connect a Gmail account first">
          <Link
            className="font-medium text-primary underline underline-offset-2"
            params={{ resource: 'settings' }}
            to="/dashboard/$resource"
          >
            Open Settings
          </Link>{' '}
          to choose the accounts Inkling follows.
        </EmptyState>
      </div>
    );
  }

  const shown = mailboxes.filter((mailbox) => !account || mailbox.email === account);

  if (shown.length === 0) {
    return (
      <div className="rounded-xl border bg-background">
        <EmptyState title="This account is not connected">
          Inkling knows it from tracked emails only. Connect it in Settings to see its conversations.
        </EmptyState>
      </div>
    );
  }

  const isImporting = shown.some((mailbox) => mailbox.status === 'importing');
  const interrupted = shown.filter((mailbox) => mailbox.status === 'failing' || mailbox.status === 'reauthorize');

  return (
    <>
      {isImporting ? (
        <output className="block text-sm text-muted-foreground">Mail is still being imported, so these lists are not complete yet.</output>
      ) : null}
      {interrupted.length > 0 ? (
        <p className="text-sm" role="alert">
          These lists may be out of date for {interrupted.map((mailbox) => mailbox.email).join(', ')}.{' '}
          <Link
            className="font-medium text-primary underline underline-offset-2"
            params={{ resource: 'settings' }}
            to="/dashboard/$resource"
          >
            Check Settings
          </Link>
        </p>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-2">
        <ConversationList
          description="They wrote last"
          emptyText="Nobody is waiting for you."
          title="Waiting for your reply"
          waiting={waiting.onOwner}
        />
        <ConversationList
          description="You wrote last, more than 2 days ago"
          emptyText="You are not waiting for anyone."
          title="Waiting for their reply"
          waiting={waiting.onOthers}
        />
      </div>
    </>
  );
}
