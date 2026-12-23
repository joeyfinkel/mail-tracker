import { waitUntil } from 'cloudflare:workers';

import { getConfig, getDatabase, getEncryptionKey } from '../config';

import { type SyncContext, syncAllMailboxes, syncMailbox } from './sync';

function createSyncContext(): SyncContext | null {
  const encryptionKey = getEncryptionKey();
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = getConfig();

  return encryptionKey ? { clientId, clientSecret, database: getDatabase(), encryptionKey } : null;
}

/** Starts syncing a mailbox after the response has been sent. */
export function startMailboxSync(mailboxId: string) {
  const context = createSyncContext();

  if (context) {
    waitUntil(syncMailbox(context, mailboxId));
  }
}

export async function runScheduledSync() {
  const context = createSyncContext();

  if (context) {
    await syncAllMailboxes(context);
  }
}
