import { createFileRoute } from '@tanstack/react-router';

import { getConfig, getDatabase } from '../../../server/config';

import { handleExtensionAuthorize } from '../../../server/extension/authorize';

export const Route = createFileRoute('/api/extension/authorize')({
  server: {
    handlers: {
      GET: ({ request }) => handleExtensionAuthorize(request, getDatabase(), getConfig()),
    },
  },
});
