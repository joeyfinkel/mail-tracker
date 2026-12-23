import { createFileRoute } from '@tanstack/react-router';

import { findSession } from '../../server/auth/session';

import { getDatabase } from '../../server/config';

export const Route = createFileRoute('/api/session')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const session = await findSession(getDatabase(), request);
        const headers = { 'Cache-Control': 'no-store' };

        if (!session) {
          return Response.json({ error: 'Not signed in' }, { status: 401, headers });
        }

        return Response.json({ email: session.email, name: session.name }, { headers });
      },
    },
  },
});
