import { queryOptions } from '@tanstack/react-query';

import { createServerFn } from '@tanstack/react-start';

import { z } from 'zod';

import { readAccounts } from '../server/accounts';

import { ownerMiddleware } from '../server/auth/current-owner';

export const accountSchema = z.object({ account: z.email().toLowerCase().optional() });

const getAccounts = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .handler(({ context }) => readAccounts(context.database, context.ownerId));

export const accountsQuery = queryOptions({
  // Connecting or disconnecting a mailbox changes this list too.
  queryKey: ['mailboxes', 'accounts'],
  queryFn: () => getAccounts(),
});
