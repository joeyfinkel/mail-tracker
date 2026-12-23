import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';

import { createServerFn } from '@tanstack/react-start';

import { z } from 'zod';

import { ownerMiddleware } from '../server/auth/current-owner';

import { deleteTracker } from '../server/trackers/delete';

import { readActivity, readOverview, readTrackers } from '../server/trackers/read';

import { accountSchema } from './accounts';

const pageSchema = accountSchema.extend({ cursor: z.string().nullable() });

const getOverview = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(accountSchema)
  .handler(({ context, data }) => readOverview(context.database, { account: data.account, ownerId: context.ownerId }));

const getActivity = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(pageSchema)
  .handler(({ context, data }) => readActivity(context.database, { account: data.account, ownerId: context.ownerId }, data.cursor));

const getTrackers = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(pageSchema)
  .handler(({ context, data }) => readTrackers(context.database, { account: data.account, ownerId: context.ownerId }, data.cursor));

export const removeTracker = createServerFn({ method: 'POST' })
  .middleware([ownerMiddleware])
  .validator(z.object({ trackerId: z.string() }))
  .handler(({ context, data }) => deleteTracker(context.database, { ownerId: context.ownerId, trackerId: data.trackerId }));

export type Tracker = Awaited<ReturnType<typeof getTrackers>>['items'][number];
export type Overview = Awaited<ReturnType<typeof getOverview>>;
export type ActivityEvent = Awaited<ReturnType<typeof getActivity>>['items'][number];

export function overviewQuery(account?: string) {
  return queryOptions({
    queryKey: ['trackers', 'overview', { account }],
    queryFn: () => getOverview({ data: { account } }),
  });
}

export function activityQuery(account?: string) {
  return infiniteQueryOptions({
    queryKey: ['trackers', 'activity', { account }],
    queryFn: ({ pageParam }) => getActivity({ data: { account, cursor: pageParam } }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  });
}

export function trackersQuery(account?: string) {
  return infiniteQueryOptions({
    queryKey: ['trackers', 'list', { account }],
    queryFn: ({ pageParam }) => getTrackers({ data: { account, cursor: pageParam } }),
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextCursor,
  });
}
