import { defineConfig } from 'wxt';

import { labelIcons } from './label-icons';

import { getAppLabel, getAppOrigin } from './src/lib/build-environment';

const label = getAppLabel(process.env);

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  hooks: {
    'build:publicAssets': async (_wxt, files) => {
      if (label) {
        await labelIcons(files, label);
      }
    },
  },
  manifest: () => ({
    name: 'Inkling',
    description: 'Track email activity and view context without leaving Gmail.',
    permissions: ['identity', 'storage'],
    host_permissions: ['https://mail.google.com/*', `${getAppOrigin(process.env)}/*`],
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
