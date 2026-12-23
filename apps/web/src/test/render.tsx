import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createMemoryHistory, createRootRoute, createRouter } from '@tanstack/react-router';
import { render } from '@testing-library/react';

/** Renders a page with a router and a query cache that the test has already filled. */
export async function renderPage(
  page: React.ReactNode,
  queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } }),
  path = '/',
) {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [path] }),
    routeTree: createRootRoute({
      component: () => <QueryClientProvider client={queryClient}>{page}</QueryClientProvider>,
    }),
  });

  await router.load();

  return render(<RouterProvider router={router} />);
}

export function createSeededQueryClient(entries: Array<{ data: unknown; queryKey: readonly unknown[] }>) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });

  for (const { data, queryKey } of entries) {
    queryClient.setQueryData(queryKey, data);
  }

  return queryClient;
}
