import { AccountFilter } from '../../-components/account-filter';
import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';
import { createResourceConfig, createResourceLayout } from '../../-utils/layout';
import { WaitingConversations } from './waiting-conversations';

const FollowUpsPage = Object.assign(
  createResourceLayout({
    resource: 'followUps',
    name: 'FollowUpsPage',
    title: 'Follow-ups',
    description: 'Conversations from the last 30 days where someone owes a reply.',
    filters: <AccountFilter />,
  }),
  { Error: ErrorState, Loading: LoadingState },
);

export const followUpsConfig = createResourceConfig.forResource('followUps', {
  component: (
    <FollowUpsPage>
      <WaitingConversations />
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
