import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';
import { ResourcePlaceholder } from '../../-components/resource-placeholder';
import { createResourceConfig, createResourceLayout } from '../../-utils/layout';

const FollowUpsPage = Object.assign(
  createResourceLayout({
    resource: 'followUps',
    name: 'FollowUpsPage',
    title: 'Follow-ups',
    description: 'Messages that need your attention, prioritized by timing and engagement.',
  }),
  { Error: ErrorState, Loading: LoadingState },
);

export const followUpsConfig = createResourceConfig.forResource('followUps', {
  component: (
    <FollowUpsPage>
      <ResourcePlaceholder />
    </FollowUpsPage>
  ),
  pendingComponent: (
    <FollowUpsPage>
      <FollowUpsPage.Loading />
    </FollowUpsPage>
  ),
  errorComponent: (
    <FollowUpsPage>
      <FollowUpsPage.Error />
    </FollowUpsPage>
  ),
});
