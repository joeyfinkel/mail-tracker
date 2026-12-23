import { Button } from '@inkling/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { type Mailbox, disconnect } from '../../../../queries/mailboxes';
import { AccountDot } from '../../-components/account-dot';
import { RelativeTime } from '../../-components/relative-time';

const statusLabels: Record<Mailbox['status'], string> = {
  current: 'Up to date',
  failing: 'Gmail could not be reached. Trying again every few minutes.',
  importing: 'Importing the last 90 days…',
  reauthorize: 'Access has ended. Connect this account again to resume.',
};

export function MailboxRow({ mailbox }: { mailbox: Mailbox }) {
  const queryClient = useQueryClient();
  const [isConfirming, setIsConfirming] = useState(false);
  const disconnection = useMutation({
    mutationFn: () => disconnect({ data: { mailboxId: mailbox.id } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mailboxes'] }),
  });

  return (
    <li className="flex flex-wrap items-center gap-4 p-5">
      <div className="min-w-0 flex-1 max-sm:basis-full">
        <p className="flex items-center gap-2 text-sm font-medium">
          <AccountDot email={mailbox.email} />
          <span className="truncate">{mailbox.email}</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {statusLabels[mailbox.status]} · {mailbox.messageCount.toLocaleString('en')} messages
          {mailbox.syncedAt ? (
            <>
              {' '}
              · checked <RelativeTime date={mailbox.syncedAt} />
            </>
          ) : null}
        </p>
        {disconnection.isError ? (
          <p className="mt-1 text-sm" role="alert">
            This account could not be disconnected. Please try again.
          </p>
        ) : null}
      </div>
      {isConfirming ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm">Delete its imported mail from Inkling?</p>
          <Button disabled={disconnection.isPending} onClick={() => disconnection.mutate()}>
            {disconnection.isPending ? 'Disconnecting…' : 'Disconnect'}
          </Button>
          <Button disabled={disconnection.isPending} onClick={() => setIsConfirming(false)} variant="outline">
            Keep
          </Button>
        </div>
      ) : (
        <Button aria-label={`Disconnect ${mailbox.email}`} onClick={() => setIsConfirming(true)} variant="outline">
          Disconnect
        </Button>
      )}
    </li>
  );
}
