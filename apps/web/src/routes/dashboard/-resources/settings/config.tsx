import { ErrorState } from '../../-components/error-state';
import { LoadingState } from '../../-components/loading-state';
import { createResourceConfig, createResourceLayout } from '../../-utils/layout';
import { Mailboxes } from './mailboxes';

const SettingsPage = Object.assign(
  createResourceLayout({
    resource: 'settings',
    name: 'SettingsPage',
    title: 'Settings',
    description: 'Choose which Gmail accounts Inkling follows.',
  }),
  { Error: ErrorState, Loading: LoadingState },
);

export const settingsConfig = createResourceConfig.forResource('settings', {
  component: (
    <SettingsPage>
      <Mailboxes />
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
