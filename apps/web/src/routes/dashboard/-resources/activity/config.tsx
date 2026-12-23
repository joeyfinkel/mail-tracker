import { AccountFilter } from '../../-components/account-filter';
import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';

import { createResourceConfig, createResourceLayout } from '../../-utils/layout';
import { ActivityList } from './list';

const ActivityPage = Object.assign(
  createResourceLayout({
    resource: 'activity',
    name: 'ActivityPage',
    title: 'Activity',
    description: 'A chronological feed of opens and clicks. Blocked images and mail proxies make these estimates, not proof.',
    filters: <AccountFilter />,
  }),
  { Error: ErrorState, Loading: LoadingState },
);

export const activityConfig = createResourceConfig.forResource('activity', {
  component: (
    <ActivityPage>
      <ActivityList />
    </ActivityPage>
  ),
  pendingComponent: (
    <ActivityPage>
      <ActivityPage.Loading />
    </ActivityPage>
  ),
  errorComponent: (
    <ActivityPage>
      <ActivityPage.Error />
    </ActivityPage>
  ),
});
