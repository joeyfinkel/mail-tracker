import { Outlet, createFileRoute, redirect } from '@tanstack/react-router';

import { sessionQuery } from '../../queries/session';
import { Shell } from './-utils/layout';

export const Route = createFileRoute('/dashboard')({
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.ensureQueryData(sessionQuery);

    if (!session) {
      throw redirect({ to: '/' });
    }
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
