import { Navigate, createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import { dashboardPageConfig } from './-utils/page-config';
import { resources } from './-utils/layout';
import { resourceLoaders } from './-utils/resource-loaders';

const dashboardResources = resources.omit('overview');

type ResourceState = 'component' | 'errorComponent' | 'pendingComponent';

const searchSchema = z.object({
  after: z.iso.date().optional().catch(undefined),
  before: z.iso.date().optional().catch(undefined),
  // Set by the Google callback after connecting a mailbox.
  mailbox: z.enum(['connected', 'failed', 'permission']).optional().catch(undefined),
  // The router reads a search for "2026" as a number.
  q: z
    .union([z.string(), z.number().transform(String), z.boolean().transform(String)])
    .pipe(z.string().trim().max(200))
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute('/dashboard/$resource')({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({
    account: search.account,
    after: search.after,
    before: search.before,
    q: search.q,
  }),
  loader: async ({ context, deps, params }) => {
    if (resourceLoaders.isValidResource(params.resource)) {
      await resourceLoaders.get(params.resource)(context.queryClient, deps);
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
