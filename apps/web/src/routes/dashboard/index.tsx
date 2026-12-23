import { createFileRoute } from '@tanstack/react-router';

import { overviewQuery } from '../../queries/trackers';
import { overviewPageConfig } from './-resources/overview/config';

export const Route = createFileRoute('/dashboard/')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(overviewQuery);
  },
  component: () => overviewPageConfig.getComponent({ resource: 'overview' }),
  pendingComponent: () => overviewPageConfig.getComponent({ resource: 'overview', component: 'pendingComponent' }),
  errorComponent: () => overviewPageConfig.getComponent({ resource: 'overview', component: 'errorComponent' }),
});
