import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: () => ({
    name: 'Inkling',
    description: 'Track email activity and view context without leaving Gmail.',
    permissions: ['identity', 'storage'],
    host_permissions: ['https://mail.google.com/*', `${process.env.WXT_APP_ORIGIN ?? 'https://inkling.dev.mailinkling.com'}/*`],
    action: {
      default_title: 'Open Inkling',
    },
    browser_specific_settings: {
      gecko: {
        id: 'extension@mailinkling.com',
        strict_min_version: '140.0',
        data_collection_permissions: {
          required: ['personalCommunications', 'personallyIdentifyingInfo'],
        },
      },
    },
  }),
});
