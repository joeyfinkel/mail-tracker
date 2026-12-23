import { createFileRoute } from '@tanstack/react-router';

import { getConfig, getDatabase } from '../../server/config';

import { handleCreateTracker } from '../../server/trackers/handlers';

export const Route = createFileRoute('/api/trackers')({
  server: {
    handlers: {
      POST: ({ request }) => handleCreateTracker(request, getDatabase(), getConfig()),
    },
  },
});
