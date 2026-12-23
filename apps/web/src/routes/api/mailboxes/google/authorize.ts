import { createFileRoute } from '@tanstack/react-router';

import { handleMailboxAuthorize } from '../../../../server/auth/handlers';

import { getConfig, getDatabase } from '../../../../server/config';

export const Route = createFileRoute('/api/mailboxes/google/authorize')({
  server: {
    handlers: {
      POST: ({ request }) => handleMailboxAuthorize(request, { config: getConfig(), database: getDatabase() }),
    },
  },
});
