import { createFileRoute } from '@tanstack/react-router';

import { getDatabase } from '../../../server/config';

import { handlePixel } from '../../../server/trackers/handlers';

export const Route = createFileRoute('/t/$token/pixel.gif')({
  server: {
    handlers: {
      GET: ({ params, request }) => handlePixel(request, getDatabase(), params.token),
    },
  },
});
