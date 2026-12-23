import { queryOptions } from '@tanstack/react-query';

import { createServerFn } from '@tanstack/react-start';

import { z } from 'zod';

import { ownerMiddleware } from '../server/auth/current-owner';

import { getEncryptionKey } from '../server/config';

import { disconnectMailbox, dismissConversation, readMailboxes } from '../server/mailboxes/manage';

import { readWaiting } from '../server/mailboxes/waiting';

import { accountSchema } from './accounts';

const IMPORT_REFRESH_MS = 5_000;

const getMailboxes = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .handler(({ context }) => readMailboxes(context.database, context.ownerId));

const getWaiting = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(accountSchema)
  .handler(({ context, data }) => readWaiting(context.database, { account: data.account, ownerId: context.ownerId }));

export const disconnect = createServerFn({ method: 'POST' })
  .middleware([ownerMiddleware])
  .validator(z.object({ mailboxId: z.string() }))
  .handler(({ context, data }) =>
    disconnectMailbox(context.database, { encryptionKey: getEncryptionKey(), mailboxId: data.mailboxId, ownerId: context.ownerId }),
  );

export const dismiss = createServerFn({ method: 'POST' })
  .middleware([ownerMiddleware])
  .validator(z.object({ mailboxId: z.string(), threadId: z.string(), through: z.date() }))
  .handler(({ context, data }) => dismissConversation(context.database, { ...data, ownerId: context.ownerId }));

export type Mailbox = Awaited<ReturnType<typeof getMailboxes>>[number];
export type Waiting = Awaited<ReturnType<typeof getWaiting>>;
export type WaitingConversation = Waiting['onOwner']['items'][number];

export const mailboxesQuery = queryOptions({
  queryKey: ['mailboxes', 'list'],
  queryFn: () => getMailboxes(),
  refetchInterval: (query) => (query.state.data?.some((mailbox) => mailbox.status === 'importing') ? IMPORT_REFRESH_MS : false),
});

export function waitingQuery(account?: string) {
  return queryOptions({
    queryKey: ['mailboxes', 'waiting', { account }],
    queryFn: () => getWaiting({ data: { account } }),
  });
}
