import { useSearch } from '@tanstack/react-router';

/** The Gmail account the dashboard is limited to, or undefined for all of them. */
export function useAccount() {
  return useSearch({ strict: false }).account;
}
