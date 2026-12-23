import { queryOptions } from '@tanstack/react-query';

import { createServerFn } from '@tanstack/react-start';

import { getRequest } from '@tanstack/react-start/server';

import { findSession } from '../server/auth/session';

import { getDatabase } from '../server/config';

const getSession = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await findSession(getDatabase(), getRequest());

  return session ? { email: session.email, name: session.name } : null;
});

export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: () => getSession(),
});
