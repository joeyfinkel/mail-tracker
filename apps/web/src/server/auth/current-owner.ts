import { redirect } from '@tanstack/react-router';

import { createMiddleware } from '@tanstack/react-start';

import { getRequest } from '@tanstack/react-start/server';

import { getDatabase } from '../config';

import { findSession } from './session';

/** Protects a server function directly, because it can be called without ever visiting the guarded dashboard route. */
export const ownerMiddleware = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const database = getDatabase();
  const session = await findSession(database, getRequest());

  if (!session) {
    throw redirect({ to: '/' });
  }

  return next({ context: { database, ownerId: session.ownerId } });
});
