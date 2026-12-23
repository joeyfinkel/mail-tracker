import { createFileRoute } from '@tanstack/react-router';

import { handleLoginCallback } from '../../../../server/auth/handlers';

import { getConfig, getDatabase } from '../../../../server/config';

export const Route = createFileRoute('/api/oauth/google/callback')({
  server: {
    handlers: {
      GET: ({ request }) => handleLoginCallback(request, { config: getConfig(), database: getDatabase() }),
    },
  },
});
