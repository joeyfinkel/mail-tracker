import { createFileRoute } from '@tanstack/react-router';

import { handleLogout } from '../../../server/auth/handlers';

import { getConfig, getDatabase } from '../../../server/config';

export const Route = createFileRoute('/api/auth/logout')({
  server: {
    handlers: {
      POST: ({ request }) => handleLogout(request, { config: getConfig(), database: getDatabase() }),
    },
  },
});
