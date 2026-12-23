import { Button } from '@inkling/ui/button';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useSearch } from '@tanstack/react-router';

import { mailboxesQuery } from '../../../../queries/mailboxes';
import { EmptyState } from '../../-components/empty-state';
import { MailboxRow } from './mailbox-row';

const notices = {
  connected: 'Mailbox connected. The last 90 days are being imported.',
  failed: 'That mailbox could not be connected. Please try again.',
  permission: 'Inkling needs permission to view your email. Connect again and leave the Gmail checkbox selected.',
};

export function Mailboxes() {
  const { data: mailboxes } = useSuspenseQuery(mailboxesQuery);
  const { mailbox: result } = useSearch({ strict: false });

  return (
    <>
      {result ? (
        <p className="rounded-xl border bg-background p-4 text-sm" role={result === 'connected' ? 'status' : 'alert'}>
          {notices[result]}
        </p>
      ) : null}
      <section aria-labelledby="mailboxes-heading" className="rounded-xl border bg-background">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <div>
            <h2 className="font-semibold" id="mailboxes-heading">
              Gmail accounts
            </h2>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Inkling has read-only access. It stores addresses, subjects, dates and Gmail&apos;s short previews, never full messages or
              attachments.
            </p>
          </div>
          <form action="/api/mailboxes/google/authorize" method="post">
            <Button type="submit">{mailboxes.length > 0 ? 'Add another account' : 'Connect Gmail'}</Button>
          </form>
        </div>
        {mailboxes.length > 0 ? (
          <ul className="divide-y">
            {mailboxes.map((mailbox) => (
              <MailboxRow key={mailbox.id} mailbox={mailbox} />
            ))}
          </ul>
        ) : (
          <EmptyState title="No accounts connected">Connect Gmail to see which conversations are waiting for a reply.</EmptyState>
        )}
      </section>
    </>
  );
}
