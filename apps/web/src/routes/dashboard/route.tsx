import { Outlet, createFileRoute, redirect, retainSearchParams } from '@tanstack/react-router';
import { z } from 'zod';

import { accountsQuery } from '../../queries/accounts';
import { sessionQuery } from '../../queries/session';
import { Shell } from './-utils/layout';
import { readIsSidebarOpen } from './-utils/sidebar-state';

// An address that is not valid shows every account instead of an error.
const searchSchema = z.object({ account: z.email().toLowerCase().optional().catch(undefined) });

export const Route = createFileRoute('/dashboard')({
  validateSearch: searchSchema,
  search: { middlewares: [retainSearchParams(['account'])] },
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery);

    if (!session) {
      throw redirect({ to: '/' });
    }
  },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(accountsQuery);

    return { isSidebarOpen: readIsSidebarOpen() };
  },
  component: DashboardRoute,
});

function DashboardRoute() {
  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}
