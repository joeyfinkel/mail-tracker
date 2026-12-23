import { createFileRoute } from '@tanstack/react-router';

import { handleLogin } from '../../../server/auth/handlers';

import { getConfig, getDatabase } from '../../../server/config';

export const Route = createFileRoute('/api/auth/google')({
  server: {
    handlers: {
      GET: () => handleLogin({ config: getConfig(), database: getDatabase() }),
    },
  },
});
