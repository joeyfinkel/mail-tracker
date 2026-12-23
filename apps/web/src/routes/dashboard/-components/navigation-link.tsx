import { SidebarMenuButton, SidebarMenuItem, useSidebar } from '@inkling/ui/sidebar';
import { Link } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';

type NavigationLinkProps = { icon: LucideIcon; isExact: boolean; label: string; to: string };

export function NavigationLink({ icon: Icon, isExact, label, to }: NavigationLinkProps) {
  const { setIsMobileOpen } = useSidebar();

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        onClick={() => setIsMobileOpen(false)}
        render={<Link activeOptions={{ exact: isExact }} to={to} />}
        tooltip={label}
      >
        <Icon aria-hidden="true" />
        {label}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
