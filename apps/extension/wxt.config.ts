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
  zip: {
    name: 'inkling',
    // Mozilla rebuilds the extension from this. Only what the build needs is listed, so nothing private can slip in.
    sourcesRoot: '../..',
    includeSources: ['package.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'apps/extension/**', 'brand/svg/**', 'packages/**'],
  },
  manifest: ({ browser }) => ({
    name: 'Inkling',
    description: 'Track email activity and view context without leaving Gmail.',
    permissions: ['identity', 'storage'],
    host_permissions: ['https://mail.google.com/*', `${getAppOrigin(process.env)}/*`],
    action: {
      default_title: 'Open Inkling',
    },
    ...(browser === 'firefox' && {
      browser_specific_settings: {
        gecko: {
          id: 'extension@mailinkling.com',
          strict_min_version: '140.0',
          data_collection_permissions: {
            required: ['personalCommunications', 'personallyIdentifyingInfo', 'websiteContent'],
          },
        },
      },
    }),
  }),
});
