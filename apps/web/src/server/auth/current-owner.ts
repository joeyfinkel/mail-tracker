import { redirect } from '@tanstack/react-router';

import { createMiddleware } from '@tanstack/react-start';

import { getRequest } from '@tanstack/react-start/server';

import { getConfig, getDatabase } from '../config';

import { findSession, isTrustedWrite } from './session';

/** Protects a server function directly, because it can be called without ever visiting the guarded dashboard route. */
export const ownerMiddleware = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  const database = getDatabase();
  const request = getRequest();
  const session = await findSession(database, request);

  if (!session) {
    throw redirect({ to: '/' });
  }

  if (request.method !== 'GET' && !isTrustedWrite(request, getConfig().APP_ORIGIN)) {
    throw new Error('Forbidden');
  }

  return next({ context: { database, ownerId: session.ownerId } });
});
