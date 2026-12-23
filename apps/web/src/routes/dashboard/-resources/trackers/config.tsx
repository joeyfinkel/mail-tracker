import { AccountFilter } from '../../-components/account-filter';
import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';

import { createResourceConfig, createResourceLayout } from '../../-utils/layout';
import { TrackerList } from './list';

const TrackersPage = Object.assign(
  createResourceLayout({
    resource: 'trackers',
    name: 'TrackersPage',
    title: 'Trackers',
    description: 'Every email you have added a tracker to, with its counted opens and clicks.',
    filters: <AccountFilter />,
  }),
  { Error: ErrorState, Loading: LoadingState },
);

export const trackersConfig = createResourceConfig.forResource('trackers', {
  component: (
    <TrackersPage>
      <TrackerList />
    </TrackersPage>
  ),
  pendingComponent: (
    <TrackersPage>
      <TrackersPage.Loading />
    </TrackersPage>
  ),
  errorComponent: (
    <TrackersPage>
      <TrackersPage.Error />
    </TrackersPage>
  ),
});
