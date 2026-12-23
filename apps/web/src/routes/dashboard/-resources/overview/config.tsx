import { AccountFilter } from '../../-components/account-filter';
import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';
import { createResourceConfig, createResourceLayout } from '../../-utils/layout';
import { OverviewSummary } from './summary';

const OverviewPage = Object.assign(
  createResourceLayout({
    resource: 'overview',
    name: 'OverviewPage',
    title: 'Your mail at a glance',
    description: 'Engagement with the emails you tracked in the last 30 days.',
    filters: <AccountFilter />,
  }),
  { Error: ErrorState, Loading: LoadingState },
);

// The overview has its own index route, so it stays out of the shared resource page configuration.
export const overviewPageConfig = createResourceConfig({
  overview: {
    component: (
      <OverviewPage>
        <OverviewSummary />
      </OverviewPage>
    ),
    pendingComponent: (
      <OverviewPage>
        <OverviewPage.Loading />
      </OverviewPage>
    ),
    errorComponent: (
      <OverviewPage>
        <OverviewPage.Error />
      </OverviewPage>
    ),
  },
});
