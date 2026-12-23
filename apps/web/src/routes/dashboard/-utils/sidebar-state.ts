import { createIsomorphicFn } from '@tanstack/react-start';

import { getCookie } from '@tanstack/react-start/server';

const SIDEBAR_COOKIE = 'sidebar';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Read on the server too, so a collapsed sidebar does not flash open while the page loads. */
export const readIsSidebarOpen = createIsomorphicFn()
  .server(() => getCookie(SIDEBAR_COOKIE) !== 'collapsed')
  .client(() => !document.cookie.split('; ').includes(`${SIDEBAR_COOKIE}=collapsed`));

export function saveIsSidebarOpen(isOpen: boolean) {
  document.cookie = `${SIDEBAR_COOKIE}=${isOpen ? 'expanded' : 'collapsed'}; Path=/dashboard; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax; Secure`;
}
