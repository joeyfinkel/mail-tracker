// shadcn/ui's sidebar, built on ui-sdk parts instead of Radix. Add its other parts here when they are needed.
import { registerShortcut } from '@ui-sdk/core/shortcuts';
import { Drawer, DrawerBackdrop, DrawerContent, DrawerTitle } from '@ui-sdk/react/drawer';
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/react/tooltip';
import { Menu, PanelLeft } from 'lucide-react';
import { createContext, useContext, useEffect, useState } from 'react';

import { Button } from './button';
import { useIsMobile } from './use-is-mobile';
import { cn } from './utils';

type SidebarContextValue = {
  isMobile: boolean;
  isMobileOpen: boolean;
  isOpen: boolean;
  setIsMobileOpen: (isOpen: boolean) => void;
  toggle: () => void;
};

type SidebarProviderProps = React.ComponentProps<'div'> & {
  defaultOpen?: boolean;
  /** Called when the desktop sidebar is collapsed or expanded, for example to remember it. */
  onOpenChange?: (isOpen: boolean) => void;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider.');
  }

  return context;
}

export function SidebarProvider({ className, defaultOpen = true, onOpenChange, ...props }: SidebarProviderProps) {
  const isMobile = useIsMobile();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isOpen, setIsOpen] = useState(defaultOpen);

  function toggle() {
    if (isMobile) {
      setIsMobileOpen(!isMobileOpen);
    } else {
      setIsOpen(!isOpen);
      onOpenChange?.(!isOpen);
    }
  }

  useEffect(() => registerShortcut('mod+b', toggle));

  return (
    <SidebarContext value={{ isMobile, isMobileOpen, isOpen, setIsMobileOpen, toggle }}>
      <div
        className={cn('flex min-h-svh w-full [--sidebar-width-icon:3.5rem] [--sidebar-width:15rem]', className)}
        data-slot="sidebar-wrapper"
        {...props}
      />
    </SidebarContext>
  );
}

/** Collapses to icons on larger screens. On small screens it slides in over the page. */
export function Sidebar({ children, className }: { children?: React.ReactNode; className?: string }) {
  const { isMobile, isMobileOpen, isOpen, setIsMobileOpen } = useSidebar();

  if (isMobile) {
    return (
      <Drawer onOpenChange={setIsMobileOpen} open={isMobileOpen} side="left">
        <DrawerBackdrop className="bg-ink-deep/50" />
        <DrawerContent
          className={cn(
            'h-dvh max-h-none w-72 max-w-[85vw] gap-0 rounded-none border-0 bg-sidebar p-0 text-sidebar-foreground outline-none',
            className,
          )}
          id="sidebar"
          initialFocus="content"
        >
          <DrawerTitle className="sr-only">Menu</DrawerTitle>
          {children}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <div
      className="group hidden shrink-0 text-sidebar-foreground md:block"
      data-collapsible={isOpen ? undefined : 'icon'}
      data-slot="sidebar"
      data-state={isOpen ? 'expanded' : 'collapsed'}
    >
      {/* Keeps room for the sidebar, which stays in place while the page scrolls. */}
      <div className="w-(--sidebar-width) transition-[width] duration-200 ease-linear group-data-[collapsible=icon]:w-(--sidebar-width-icon) motion-reduce:transition-none" />
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-20 flex h-svh w-(--sidebar-width) flex-col bg-sidebar transition-[width] duration-200 ease-linear group-data-[collapsible=icon]:w-(--sidebar-width-icon) motion-reduce:transition-none',
          className,
        )}
        id="sidebar"
      >
        {children}
      </div>
    </div>
  );
}

/** A hamburger button on small screens and a collapse button on larger ones. */
export function SidebarTrigger({ className, ...props }: Omit<React.ComponentProps<typeof Button>, 'children' | 'onClick'>) {
  const { isMobile, isMobileOpen, isOpen, toggle } = useSidebar();

  return (
    <Button
      aria-controls="sidebar"
      aria-expanded={isMobile ? isMobileOpen : isOpen}
      aria-label={isMobile ? 'Open menu' : 'Toggle sidebar'}
      className={className}
      onClick={toggle}
      size="icon"
      variant="ghost"
      {...props}
    >
      <Menu aria-hidden="true" className="size-5 md:hidden" />
      <PanelLeft aria-hidden="true" className="hidden md:block" />
    </Button>
  );
}

export function SidebarInset({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('flex min-w-0 flex-1 flex-col', className)} data-slot="sidebar-inset" {...props} />;
}

export function SidebarHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-2 p-2', className)} data-slot="sidebar-header" {...props} />;
}

export function SidebarFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('flex flex-col gap-2 p-2', className)} data-slot="sidebar-footer" {...props} />;
}

export function SidebarContent({ className, ...props }: React.ComponentProps<'nav'>) {
  return (
    <nav
      className={cn('flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden', className)}
      data-slot="sidebar-content"
      {...props}
    />
  );
}

export function SidebarGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('flex w-full min-w-0 flex-col p-2', className)} data-slot="sidebar-group" {...props} />;
}

export function SidebarGroupLabel({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex h-8 shrink-0 items-center px-3 text-xs font-medium whitespace-nowrap text-sidebar-muted-foreground transition-[margin,opacity] duration-200 ease-linear group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0',
        className,
      )}
      data-slot="sidebar-group-label"
      {...props}
    />
  );
}

export function SidebarMenu({ className, ...props }: React.ComponentProps<'ul'>) {
  return <ul className={cn('flex w-full min-w-0 flex-col gap-1', className)} data-slot="sidebar-menu" {...props} />;
}

export function SidebarMenuItem({ className, ...props }: React.ComponentProps<'li'>) {
  return <li className={cn('relative', className)} data-slot="sidebar-menu-item" {...props} />;
}

/** Pass a link to `render` to navigate. The tooltip names the button while the sidebar only shows icons. */
export function SidebarMenuButton({
  className,
  tooltip,
  type = 'button',
  // The tooltip trigger always sets `type="button"`, which would stop a submit button from sending its form.
  render = <button type={type} />,
  ...props
}: React.ComponentProps<typeof TooltipTrigger> & { tooltip: string }) {
  const { isMobile, isOpen } = useSidebar();

  return (
    <Tooltip disabled={isMobile || isOpen} type="label">
      <TooltipTrigger
        className={cn(
          'flex h-11 w-full items-center justify-start gap-3 overflow-hidden rounded-lg border-0 bg-transparent px-3 text-left text-sm font-medium whitespace-nowrap text-sidebar-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring not-data-[status=active]:hover:bg-sidebar-border not-data-[status=active]:hover:text-sidebar-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground md:h-10 [&>svg]:size-4 [&>svg]:shrink-0',
          className,
        )}
        data-slot="sidebar-menu-button"
        render={render}
        {...props}
      />
      <TooltipContent className="rounded-md bg-ink-deep px-2.5 py-1.5 text-xs font-medium text-white" side="right">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}
