import { createFileRoute } from '@tanstack/react-router';

import { handleLoginCallback } from '../../../../server/auth/handlers';

import { getConfig, getDatabase, getEncryptionKey } from '../../../../server/config';

import { startMailboxSync } from '../../../../server/mailboxes/run';

export const Route = createFileRoute('/api/oauth/google/callback')({
  server: {
    handlers: {
      GET: ({ request }) =>
        handleLoginCallback(request, {
          config: getConfig(),
          database: getDatabase(),
          encryptionKey: getEncryptionKey(),
          onMailboxConnected: startMailboxSync,
        }),
    },
  },
});
