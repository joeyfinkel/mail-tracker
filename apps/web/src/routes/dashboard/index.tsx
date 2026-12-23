import { createFileRoute } from '@tanstack/react-router';

import { attentionQuery } from '../../queries/attention';
import { overviewQuery } from '../../queries/trackers';
import { overviewPageConfig } from './-resources/overview/config';

export const Route = createFileRoute('/dashboard/')({
  loaderDeps: ({ search }) => ({ account: search.account }),
  loader: async ({ context, deps }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(attentionQuery(deps.account)),
      context.queryClient.ensureQueryData(overviewQuery(deps.account)),
    ]);
  },
  component: () => overviewPageConfig.getComponent({ resource: 'overview' }),
  pendingComponent: () => overviewPageConfig.getComponent({ resource: 'overview', component: 'pendingComponent' }),
  errorComponent: () => overviewPageConfig.getComponent({ resource: 'overview', component: 'errorComponent' }),
});
