import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';

import { createServerFn } from '@tanstack/react-start';

import { z } from 'zod';

import { ownerMiddleware } from '../server/auth/current-owner';

import { deleteTracker } from '../server/trackers/delete';

import { readActivity, readOverview, readTrackers } from '../server/trackers/read';

const pageSchema = z.object({ cursor: z.string().nullable() });

const getOverview = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .handler(({ context }) => readOverview(context.database, context.ownerId));

const getActivity = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(pageSchema)
  .handler(({ context, data }) => readActivity(context.database, context.ownerId, data.cursor));

const getTrackers = createServerFn({ method: 'GET' })
  .middleware([ownerMiddleware])
  .validator(pageSchema)
  .handler(({ context, data }) => readTrackers(context.database, context.ownerId, data.cursor));

export const removeTracker = createServerFn({ method: 'POST' })
  .middleware([ownerMiddleware])
  .validator(z.object({ trackerId: z.string() }))
  .handler(({ context, data }) => deleteTracker(context.database, { ownerId: context.ownerId, trackerId: data.trackerId }));

export type Tracker = Awaited<ReturnType<typeof getTrackers>>['items'][number];
export type Overview = Awaited<ReturnType<typeof getOverview>>;
export type ActivityEvent = Awaited<ReturnType<typeof getActivity>>['items'][number];

export const overviewQuery = queryOptions({
  queryKey: ['trackers', 'overview'],
  queryFn: () => getOverview(),
});

export const activityQuery = infiniteQueryOptions({
  queryKey: ['trackers', 'activity'],
  queryFn: ({ pageParam }) => getActivity({ data: { cursor: pageParam } }),
  initialPageParam: null as string | null,
  getNextPageParam: (page) => page.nextCursor,
});

export const trackersQuery = infiniteQueryOptions({
  queryKey: ['trackers', 'list'],
  queryFn: ({ pageParam }) => getTrackers({ data: { cursor: pageParam } }),
  initialPageParam: null as string | null,
  getNextPageParam: (page) => page.nextCursor,
});
