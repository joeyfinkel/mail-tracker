import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@inkling/ui/sidebar';
import { useSuspenseQuery } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';

import { sessionQuery } from '../../../queries/session';

export function AccountMenu() {
  const { data: session } = useSuspenseQuery(sessionQuery);

  if (!session) {
    return null;
  }

  const name = session.name ?? session.email;

  return (
    <SidebarMenu>
      <SidebarMenuItem className="flex items-center gap-3 overflow-hidden px-1 py-2">
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-border text-sm font-semibold uppercase"
        >
          {name.charAt(0)}
        </span>
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          {session.name ? <p className="truncate text-sm font-medium">{session.name}</p> : null}
          <p className="truncate text-xs text-sidebar-muted-foreground">{session.email}</p>
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <form action="/api/auth/logout" method="post">
          <SidebarMenuButton tooltip="Sign out" type="submit">
            <LogOut aria-hidden="true" />
            Sign out
          </SidebarMenuButton>
        </form>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
