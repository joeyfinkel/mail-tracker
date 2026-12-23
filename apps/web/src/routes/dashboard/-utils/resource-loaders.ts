import type { QueryClient } from '@tanstack/react-query';

import { mailboxesQuery, waitingQuery } from '../../../queries/mailboxes';

import { activityQuery, trackersQuery } from '../../../queries/trackers';

import { createResourceLinks } from './layout';

/** Loads each resource's data before its page renders. */
export const resourceLoaders = createResourceLinks.createResourceMap({
  activity: (queryClient: QueryClient, account?: string) => queryClient.ensureInfiniteQueryData(activityQuery(account)),
  followUps: (queryClient: QueryClient, account?: string) =>
    Promise.all([queryClient.ensureQueryData(mailboxesQuery), queryClient.ensureQueryData(waitingQuery(account))]),
  settings: (queryClient: QueryClient) => queryClient.ensureQueryData(mailboxesQuery),
  trackers: (queryClient: QueryClient, account?: string) => queryClient.ensureInfiniteQueryData(trackersQuery(account)),
});
