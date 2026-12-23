import { useSearch } from '@tanstack/react-router';

/** What the owner searched for, read from the URL. */
export function useCriteria() {
  const { after, before, q } = useSearch({ strict: false });

  return { after, before, q };
}
