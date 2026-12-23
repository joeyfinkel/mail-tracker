import { queryOptions } from '@tanstack/react-query';

import { createServerFn } from '@tanstack/react-start';

import { ownerMiddleware } from '../server/auth/current-owner';

import { type SearchCriteria, criteriaSchema, readSearch } from '../server/search';

import { accountSchema } from './accounts';

const getSearch = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(accountSchema.extend(criteriaSchema.shape))
  .handler(({ context, data: { account, ...criteria } }) => readSearch(context.database, { account, ownerId: context.ownerId }, criteria));

export type SearchResults = NonNullable<Awaited<ReturnType<typeof getSearch>>>;

export function searchQuery({ account, after, before, q }: SearchCriteria & { account?: string | undefined }) {
  return queryOptions({
    // Shares the trackers key, so deleting a tracker also refreshes the results.
    queryKey: ['trackers', 'search', { account, after, before, q }],
    queryFn: () => getSearch({ data: { account, after, before, q } }),
  });
}
