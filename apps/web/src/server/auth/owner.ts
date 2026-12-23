import { eq } from 'drizzle-orm';

import type { Database } from '../db/client';

import { owners } from '../db/schema';

import type { GoogleIdentity } from './google';

// The app has a single owner, so a fixed key makes a second owner impossible even under concurrent logins.
const OWNER_ID = 'owner';

/** Returns the owner's ID, creating the profile on first login, or null when the identity is not the owner. */
export async function signInOwner(database: Database, identity: GoogleIdentity, ownerEmail: string) {
  if (!identity.emailVerified || identity.email.toLowerCase() !== ownerEmail) {
    return null;
  }

  await database
    .insert(owners)
    .values({
      id: OWNER_ID,
      googleSubject: identity.subject,
      email: identity.email,
      name: identity.name,
      createdAt: new Date(),
    })
    .onConflictDoNothing();

  const [owner] = await database.select().from(owners).where(eq(owners.id, OWNER_ID));

  return owner?.googleSubject === identity.subject ? owner.id : null;
}
