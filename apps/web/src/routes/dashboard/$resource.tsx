import { Navigate, createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import { dashboardPageConfig } from './-utils/page-config';
import { resources } from './-utils/layout';
import { resourceLoaders } from './-utils/resource-loaders';

const dashboardResources = resources.omit('overview');

type ResourceState = 'component' | 'errorComponent' | 'pendingComponent';

// Set by the Google callback after connecting a mailbox.
const searchSchema = z.object({ mailbox: z.enum(['connected', 'failed', 'permission']).optional().catch(undefined) });

export const Route = createFileRoute('/dashboard/$resource')({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ account: search.account }),
  loader: async ({ context, deps, params }) => {
    if (resourceLoaders.isValidResource(params.resource)) {
      await resourceLoaders.get(params.resource)(context.queryClient, deps.account);
    }
  },
  component: () => <ResourcePage state="component" />,
  pendingComponent: () => <ResourcePage state="pendingComponent" />,
  errorComponent: () => <ResourcePage state="errorComponent" />,
});

function ResourcePage({ state }: { state: ResourceState }) {
  const { resource } = Route.useParams();

  if (!dashboardResources.isResource(resource)) {
    return <Navigate to="/dashboard" />;
  }

  return dashboardPageConfig.getComponent({ resource, component: state });
}
