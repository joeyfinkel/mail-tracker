import type { GoogleIdentity } from '../auth/google';

import type { Database } from '../db/client';

import { mailboxes } from '../db/schema';

import { encrypt } from './encryption';

type SaveMailboxInput = {
  encryptionKey: string;
  identity: GoogleIdentity;
  ownerId: string;
  refreshToken: string;
};

/** Connects a mailbox, or renews access when the same Google account is connected again. */
export async function saveMailbox(database: Database, { encryptionKey, identity, ownerId, refreshToken }: SaveMailboxInput) {
  const encryptedRefreshToken = await encrypt(refreshToken, encryptionKey, identity.subject);
  // A fresh import also covers anything missed while access was lost. Known messages are updated, not duplicated.
  const restart = { encryptedRefreshToken, historyId: null, importPageToken: null, leaseExpiresAt: null, status: 'importing' } as const;
  const [mailbox] = await database
    .insert(mailboxes)
    .values({
      ...restart,
      id: crypto.randomUUID(),
      ownerId,
      googleSubject: identity.subject,
      email: identity.email.toLowerCase(),
      createdAt: new Date(),
    })
    .onConflictDoUpdate({ target: mailboxes.googleSubject, set: { ...restart, email: identity.email.toLowerCase() } })
    .returning({ id: mailboxes.id });

  if (!mailbox) {
    throw new Error('The mailbox was not saved');
  }

  return mailbox.id;
}
