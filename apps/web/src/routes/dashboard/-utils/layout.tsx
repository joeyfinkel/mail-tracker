import { defineResourceLayout } from '@jfdevelops/react-layout';
import { reactNode } from '@jfdevelops/react-layout-adapter-zod';
import { Logo } from '@inkling/ui/logo';
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarTrigger,
} from '@inkling/ui/sidebar';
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
import { NavigationLink } from '../-components/navigation-link';
import { SearchLink } from '../-components/search-link';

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
          <SidebarHeader className="h-16 flex-row items-center gap-3 overflow-hidden border-b border-sidebar-border px-2.5">
            <Logo className="size-9 shrink-0" label={appLabel} />
            <div className="whitespace-nowrap group-data-[collapsible=icon]:hidden">
              <p className="font-semibold leading-none">Inkling</p>
              <p className="mt-1 text-xs text-sidebar-muted-foreground">Personal workspace</p>
            </div>
          </SidebarHeader>

          <SidebarContent aria-label="Dashboard">
            {dashboardNavigation.map((group, index) => (
              <SidebarGroup key={group.label ?? index}>
                {group.label ? <SidebarGroupLabel>{group.label}</SidebarGroupLabel> : null}
                <SidebarMenu>
                  {group.links.map((item) => (
                    <NavigationLink
                      icon={navigationIcons[item.resource]}
                      isExact={item.resource === 'overview'}
                      key={item.resource}
                      label={item.label}
                      to={item.resource === 'overview' ? '/dashboard' : `/dashboard/${item.resource}`}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter className="border-t border-sidebar-border">
            <AccountMenu />
          </SidebarFooter>
        </composables.Sidebar>

        <composables.Content>
          <composables.Header>
            <SidebarTrigger />
            <Link className="flex items-center gap-2 font-semibold md:hidden" to="/dashboard">
              <Logo className="size-7" label={appLabel} />
              Inkling
            </Link>
            <SearchLink />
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
          <h1 className="text-2xl font-extrabold tracking-[-0.03em] md:text-3xl">{title}</h1>
          {description ? <p className="mt-1 max-w-2xl text-sm text-muted-foreground md:mt-2 md:text-base">{description}</p> : null}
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
