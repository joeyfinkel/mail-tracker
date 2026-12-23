import { queryOptions } from '@tanstack/react-query';

import { createServerFn } from '@tanstack/react-start';

import { readAttention } from '../server/attention';

import { ownerMiddleware } from '../server/auth/current-owner';

import { accountSchema } from './accounts';

const getAttention = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(accountSchema)
  .handler(({ context, data }) => readAttention(context.database, { account: data.account, ownerId: context.ownerId }));

export type Attention = Awaited<ReturnType<typeof getAttention>>;

export function attentionQuery(account?: string) {
  return queryOptions({
    queryKey: ['attention', { account }],
    queryFn: () => getAttention({ data: { account } }),
  });
}
