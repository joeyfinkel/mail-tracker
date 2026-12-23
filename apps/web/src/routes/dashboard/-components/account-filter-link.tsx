import { Link } from '@tanstack/react-router';

export function AccountFilterLink({ account, children }: { account?: string; children: React.ReactNode }) {
  return (
    <Link
      // Without an exact match, "All accounts" would stay marked while a single account is selected.
      activeOptions={{ exact: true, includeSearch: true }}
      className="inline-flex shrink-0 items-center md:max-w-full md:shrink gap-2 rounded-full border bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent data-[status=active]:border-primary data-[status=active]:bg-accent data-[status=active]:ring-1 data-[status=active]:ring-primary"
      search={(previous) => ({ ...previous, account })}
      to="."
    >
      {children}
    </Link>
  );
}
