import { z } from 'zod';

import { findSession } from '../auth/session';

import type { Database } from '../db/client';

import { threadIdSchema } from '../trackers/create';

import { readConversation } from './conversation';

const conversationSchema = z.object({ account: z.email().toLowerCase(), threadId: threadIdSchema });

export async function handleReadConversation(request: Request, database: Database) {
  const headers = { 'Cache-Control': 'no-store' };
  const session = await findSession(database, request);

  if (!session) {
    return Response.json({ error: 'Not signed in' }, { status: 401, headers });
  }

  const reference = conversationSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));

  if (!reference.success) {
    return Response.json({ error: 'Invalid conversation' }, { status: 400, headers });
  }

  return Response.json(await readConversation(database, { ...reference.data, ownerId: session.ownerId }), { headers });
}
