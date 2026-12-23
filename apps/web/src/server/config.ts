import { env } from 'cloudflare:workers';

import { z } from 'zod';

import { createDatabase } from './db/client';

const configSchema = z.object({
  APP_ORIGIN: z.url().transform((url) => new URL(url).origin),
  EXTENSION_REDIRECT_ORIGINS: z
    .string()
    .default('')
    .transform((origins) =>
      origins
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  OWNER_EMAIL: z.email().transform((email) => email.toLowerCase()),
});

/** Read per request: Workers inject bindings per request, not at module load. */
export function getConfig() {
  const result = configSchema.safeParse(env);

  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join('.'));

    throw new Error(`Missing or invalid configuration: ${names.join(', ')}`);
  }

  return result.data;
}

/** Kept apart from the main configuration so a missing key only affects mailboxes, not signing in. */
export function getEncryptionKey() {
  return env.TOKEN_ENCRYPTION_KEY;
}

export function getDatabase() {
  return createDatabase(env.DB);
}
