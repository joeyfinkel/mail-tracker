import { createFileRoute } from '@tanstack/react-router';

import { getDatabase } from '../../server/config';

import { handleReadConversation } from '../../server/mailboxes/handlers';

export const Route = createFileRoute('/api/conversations')({
  server: {
    handlers: {
      GET: ({ request }) => handleReadConversation(request, getDatabase()),
    },
  },
});
