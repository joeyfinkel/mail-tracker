import { Sidebar, SidebarInset, SidebarProvider } from '@inkling/ui/sidebar';
import { getRouteApi } from '@tanstack/react-router';

import { saveIsSidebarOpen } from '../-utils/sidebar-state';

const dashboardRoute = getRouteApi('/dashboard');

export function DashboardLayout({ children }: { children?: React.ReactNode }) {
  const { isSidebarOpen } = dashboardRoute.useLoaderData();

  return (
    <SidebarProvider className="bg-muted text-foreground" defaultOpen={isSidebarOpen} onOpenChange={saveIsSidebarOpen}>
      {children}
    </SidebarProvider>
  );
}

export function DashboardSidebar({ children }: { children?: React.ReactNode }) {
  return <Sidebar>{children}</Sidebar>;
}

export function DashboardContent({ children }: { children?: React.ReactNode }) {
  return <SidebarInset>{children}</SidebarInset>;
}

export function DashboardHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-10 flex h-14 items-center gap-2 border-b bg-background px-3 md:h-16 md:px-4 lg:px-6">
      {children}
    </header>
  );
}

export function DashboardResourceLayout({ children }: { children?: React.ReactNode }) {
  return <main className="space-y-5 p-4 md:space-y-6 md:p-6 lg:p-8">{children}</main>;
}

export function DashboardResourceHeading({ children }: { children?: React.ReactNode }) {
  return <section>{children}</section>;
}
