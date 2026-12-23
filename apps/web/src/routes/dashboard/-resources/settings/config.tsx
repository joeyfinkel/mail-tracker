import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';
import { ResourcePlaceholder } from '../../-components/resource-placeholder';
import { createResourceConfig, createResourceLayout } from '../../-utils/layout';

const SettingsPage = Object.assign(
  createResourceLayout({
    resource: 'settings',
    name: 'SettingsPage',
    title: 'Settings',
    description: 'Manage connected Google accounts, browser extensions, and privacy preferences.',
  }),
  { Error: ErrorState, Loading: LoadingState },
);

export const settingsConfig = createResourceConfig.forResource('settings', {
  component: (
    <SettingsPage>
      <ResourcePlaceholder />
    </SettingsPage>
  ),
  pendingComponent: (
    <SettingsPage>
      <SettingsPage.Loading />
    </SettingsPage>
  ),
  errorComponent: (
    <SettingsPage>
      <SettingsPage.Error />
    </SettingsPage>
  ),
});
