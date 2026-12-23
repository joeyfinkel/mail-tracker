import type { QueryClient } from '@tanstack/react-query';

import { mailboxesQuery, waitingQuery } from '../../../queries/mailboxes';

import { activityQuery, trackersQuery } from '../../../queries/trackers';

import { createResourceLinks } from './layout';

/** Loads each resource's data before its page renders. */
export const resourceLoaders = createResourceLinks.createResourceMap({
  activity: (queryClient: QueryClient) => queryClient.ensureInfiniteQueryData(activityQuery),
  followUps: (queryClient: QueryClient) =>
    Promise.all([queryClient.ensureQueryData(mailboxesQuery), queryClient.ensureQueryData(waitingQuery)]),
  settings: (queryClient: QueryClient) => queryClient.ensureQueryData(mailboxesQuery),
  trackers: (queryClient: QueryClient) => queryClient.ensureInfiniteQueryData(trackersQuery),
});
