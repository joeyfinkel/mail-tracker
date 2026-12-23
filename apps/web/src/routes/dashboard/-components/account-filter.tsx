import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';

import { accountsQuery } from '../../../queries/accounts';
import { useAccount } from '../-utils/use-account';
import { AccountDot } from './account-dot';
import { AccountFilterLink } from './account-filter-link';

/** Limits the dashboard to one Gmail account. The choice lives in the URL and is applied by the server. */
export function AccountFilter() {
  const { data: accounts } = useSuspenseQuery(accountsQuery);
  const selected = useAccount();
  // A saved link can name an account that no longer has any data.
  const options = selected && !accounts.includes(selected) ? [...accounts, selected] : accounts;

  if (options.length === 0) {
    return null;
  }

  return (
    <nav aria-label="Filter by account" className="mt-5 flex flex-wrap items-center gap-2">
      <AccountFilterLink>All accounts</AccountFilterLink>
      {options.map((email) => (
        <AccountFilterLink account={email} key={email}>
          <AccountDot email={email} />
          <span className="truncate">{email}</span>
        </AccountFilterLink>
      ))}
      <Link
        className="inline-flex items-center gap-1 px-2 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        params={{ resource: 'settings' }}
        to="/dashboard/$resource"
      >
        <Plus aria-hidden="true" className="size-4" />
        Add account
      </Link>
    </nav>
  );
}
