import { useSyncExternalStore } from 'react';

// Matches Tailwind's `md` breakpoint.
const MOBILE_QUERY = '(width < 48rem)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);

  query.addEventListener('change', onChange);

  return () => query.removeEventListener('change', onChange);
}

/** False on the server, so check that the desktop version is hidden with CSS on small screens. */
export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}
