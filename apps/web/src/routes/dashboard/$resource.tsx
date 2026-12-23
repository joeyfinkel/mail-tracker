import { Navigate, createFileRoute } from '@tanstack/react-router';

import { dashboardPageConfig } from './-utils/page-config';
import { resources } from './-utils/layout';
import { resourceLoaders } from './-utils/resource-loaders';

const dashboardResources = resources.omit('overview');

type ResourceState = 'component' | 'errorComponent' | 'pendingComponent';

export const Route = createFileRoute('/dashboard/$resource')({
  loader: async ({ context, params }) => {
    if (resourceLoaders.isValidResource(params.resource)) {
      await resourceLoaders.get(params.resource)(context.queryClient);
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
