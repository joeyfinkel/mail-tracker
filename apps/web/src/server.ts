import handler from '@tanstack/react-start/server-entry';

import { runScheduledSync } from './server/mailboxes/run';

export default {
  fetch: handler.fetch,
  // Runs on the cron schedule in wrangler.jsonc.
  scheduled: runScheduledSync,
};
