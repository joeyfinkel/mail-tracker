import type { QueryClient } from '@tanstack/react-query';

import { mailboxesQuery, waitingQuery } from '../../../queries/mailboxes';

import { searchQuery } from '../../../queries/search';

import { activityQuery, trackersQuery } from '../../../queries/trackers';

import { createResourceLinks } from './layout';

type LoaderInput = Parameters<typeof searchQuery>[0];

/** Loads each resource's data before its page renders. */
export const resourceLoaders = createResourceLinks.createResourceMap({
  activity: (queryClient: QueryClient, { account }: LoaderInput) => queryClient.ensureInfiniteQueryData(activityQuery(account)),
  followUps: (queryClient: QueryClient, { account }: LoaderInput) =>
    Promise.all([queryClient.ensureQueryData(mailboxesQuery), queryClient.ensureQueryData(waitingQuery(account))]),
  search: (queryClient: QueryClient, input: LoaderInput) => queryClient.ensureQueryData(searchQuery(input)),
  settings: (queryClient: QueryClient) => queryClient.ensureQueryData(mailboxesQuery),
  trackers: (queryClient: QueryClient, { account }: LoaderInput) => queryClient.ensureInfiniteQueryData(trackersQuery(account)),
});
