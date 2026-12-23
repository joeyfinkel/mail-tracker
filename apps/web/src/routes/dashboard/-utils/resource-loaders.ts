import type { QueryClient } from '@tanstack/react-query';

import { activityQuery, trackersQuery } from '../../../queries/trackers';

import { createResourceLinks } from './layout';

/** Loads each resource's data before its page renders. Resources without data are left out. */
export const resourceLoaders = createResourceLinks.createResourceMap({
  activity: (queryClient: QueryClient) => queryClient.ensureInfiniteQueryData(activityQuery),
  trackers: (queryClient: QueryClient) => queryClient.ensureInfiniteQueryData(trackersQuery),
});
