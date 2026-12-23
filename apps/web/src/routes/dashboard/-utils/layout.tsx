import { defineResourceLayout } from '@jfdevelops/react-layout';
import { reactNode } from '@jfdevelops/react-layout-adapter-zod';
import { Logo } from '@inkling/ui/logo';
import { Link } from '@tanstack/react-router';
import { Activity, AtSign, ChartNoAxesCombined, Inbox, Search, Settings } from 'lucide-react';

import { appLabel } from '../../../app-label';
import { AccountMenu } from '../-components/account-menu';
import {
  DashboardContent,
  DashboardHeader,
  DashboardLayout,
  DashboardResourceHeading,
  DashboardResourceLayout,
  DashboardSidebar,
} from '../-components/layout';

export const { createResourceConfig, createResourceLayout, createResourceLinks, resources, Shell } = defineResourceLayout.withLayout({
  resources: ['overview', 'activity', 'followUps', 'trackers', 'search', 'settings'],
  options: {
    title: reactNode(),
    description: reactNode().optional(),
    filters: reactNode().optional(),
  },
  shell: {
    composables: (create) => ({
      Layout: create({
        name: ({ capitalize, resource }) => (resource ? `${capitalize(resource)}Shell` : 'DashboardShell'),
        wrapWith: DashboardLayout,
      }),
      Sidebar: create({
        name: ({ capitalize, resource }) => (resource ? `${capitalize(resource)}Sidebar` : 'DashboardSidebar'),
        wrapWith: DashboardSidebar,
      }),
      Header: create({
        name: ({ capitalize, resource }) => (resource ? `${capitalize(resource)}Header` : 'DashboardHeader'),
        wrapWith: DashboardHeader,
      }),
      Content: create({
        name: ({ capitalize, resource }) => (resource ? `${capitalize(resource)}Content` : 'DashboardContent'),
        wrapWith: DashboardContent,
      }),
    }),
    render: (_props, { children, composables }) => (
      <composables.Layout>
        <composables.Sidebar>
          <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
            <Logo className="size-9 shrink-0" label={appLabel} />
            <div>
              <p className="font-semibold leading-none">Inkling</p>
              <p className="mt-1 text-xs text-sidebar-muted-foreground">Personal workspace</p>
            </div>
          </div>

          <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto p-3 md:block md:space-y-1">
            {dashboardNavigation.flatMap((group) =>
              group.links.map((item) => {
                const Icon = navigationIcons[item.resource];
                const destination = item.resource === 'overview' ? '/dashboard' : `/dashboard/${item.resource}`;

                return (
                  <Link
                    activeOptions={{ exact: item.resource === 'overview' }}
                    className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-muted-foreground transition-colors not-data-[status=active]:hover:bg-sidebar-border not-data-[status=active]:hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground"
                    key={item.resource}
                    to={destination}
                  >
                    <Icon aria-hidden="true" className="size-4" />
                    {item.label}
                  </Link>
                );
              }),
            )}
          </nav>
        </composables.Sidebar>

        <composables.Content>
          <composables.Header>
            <AccountMenu />
          </composables.Header>
          {children}
        </composables.Content>
      </composables.Layout>
    ),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: 'optional',
        filters: 'optional',
      },
    },
    composables: (create) => ({
      ResourceLayout: create({
        name: ({ capitalize, resource }) => `${capitalize(resource)}ResourceLayout`,
        wrapWith: DashboardResourceLayout,
      }),
      ResourceHeading: create({
        name: ({ capitalize, resource }) => `${capitalize(resource)}ResourceHeading`,
        wrapWith: DashboardResourceHeading,
      }),
    }),
    render: ({ children, description, filters, title }, { composables }) => (
      <composables.ResourceLayout>
        <composables.ResourceHeading>
          <h1 className="text-3xl font-extrabold tracking-[-0.03em]">{title}</h1>
          {description ? <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p> : null}
          {filters}
        </composables.ResourceHeading>
        {children}
      </composables.ResourceLayout>
    ),
  },
});

export const dashboardNavigation = createResourceLinks.withGroups([
  {
    links: {
      overview: { label: 'Overview', href: '/dashboard' },
      activity: { label: 'Activity' },
      followUps: { label: 'Follow-ups' },
      trackers: { label: 'Trackers' },
      search: { label: 'Search' },
    },
  },
  {
    label: 'Workspace',
    links: {
      settings: { label: 'Settings' },
    },
  },
]);

const navigationIcons = {
  overview: ChartNoAxesCombined,
  activity: Activity,
  followUps: Inbox,
  trackers: AtSign,
  search: Search,
  settings: Settings,
} as const;
