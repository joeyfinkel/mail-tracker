import { createFileRoute } from '@tanstack/react-router';

import { getDatabase } from '../../../server/config';

import { handleClick } from '../../../server/trackers/handlers';

export const Route = createFileRoute('/t/$token/click')({
  server: {
    handlers: {
      GET: ({ params, request }) => handleClick(request, getDatabase(), params.token),
    },
  },
});
