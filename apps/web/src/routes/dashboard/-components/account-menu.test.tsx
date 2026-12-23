import { SidebarProvider } from '@inkling/ui/sidebar';
import { fireEvent, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { sessionQuery } from '../../../queries/session';
import { createSeededQueryClient, renderPage } from '../../../test/render';
import { AccountMenu } from './account-menu';

afterEach(() => vi.unstubAllGlobals());

test('submits the sign-out form when the button is pressed', async () => {
  const onSubmit = vi.fn((event: Event) => event.preventDefault());

  vi.stubGlobal('matchMedia', () => ({ addEventListener: vi.fn(), matches: false, removeEventListener: vi.fn() }));
  await renderPage(
    <SidebarProvider>
      <AccountMenu />
    </SidebarProvider>,
    createSeededQueryClient([{ data: { email: 'owner@example.com', name: 'Owner' }, queryKey: sessionQuery.queryKey }]),
  );

  const button = await screen.findByRole('button', { name: 'Sign out' });

  button.closest('form')?.addEventListener('submit', onSubmit);
  fireEvent.click(button);

  expect(button.getAttribute('type')).toBe('submit');
  expect(onSubmit).toHaveBeenCalledOnce();
});
