import { Sidebar, SidebarContent, SidebarMenu, SidebarProvider, SidebarTrigger } from '@inkling/ui/sidebar';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Inbox } from 'lucide-react';
import { afterEach, expect, test, vi } from 'vitest';

import { createSeededQueryClient, renderPage } from '../../../test/render';
import { NavigationLink } from './navigation-link';

function stubScreen(isMobile: boolean) {
  vi.stubGlobal('matchMedia', () => ({ addEventListener: vi.fn(), matches: isMobile, removeEventListener: vi.fn() }));
  // jsdom has no layout, so the menu cannot measure itself.
  vi.stubGlobal(
    'ResizeObserver',
    class {
      disconnect() {}
      observe() {}
      unobserve() {}
    },
  );
}

function renderSidebar(onOpenChange?: (isOpen: boolean) => void) {
  return renderPage(
    <SidebarProvider onOpenChange={onOpenChange}>
      <Sidebar>
        <SidebarContent>
          <SidebarMenu>
            <NavigationLink icon={Inbox} isExact label="Follow-ups" to="/dashboard/followUps" />
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarTrigger />
    </SidebarProvider>,
    createSeededQueryClient([]),
  );
}

afterEach(() => vi.unstubAllGlobals());

test('opens the menu on a phone and closes it after choosing a page', async () => {
  stubScreen(true);
  await renderSidebar();

  const trigger = await screen.findByRole('button', { name: 'Open menu' });

  expect(screen.queryByRole('link', { name: 'Follow-ups' })).toBeNull();

  fireEvent.click(trigger);
  fireEvent.click(await screen.findByRole('link', { name: 'Follow-ups' }));

  await waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'));
});

test('collapses to icons on a larger screen and reports the choice', async () => {
  const onOpenChange = vi.fn();

  stubScreen(false);
  await renderSidebar(onOpenChange);
  fireEvent.click(await screen.findByRole('button', { name: 'Toggle sidebar' }));

  expect(onOpenChange).toHaveBeenCalledWith(false);
  expect(screen.getByRole('link', { name: 'Follow-ups' })).toBeTruthy();
});
