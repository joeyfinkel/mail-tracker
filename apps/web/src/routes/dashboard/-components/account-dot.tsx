import { useSuspenseQuery } from '@tanstack/react-query';

import { accountsQuery } from '../../../queries/accounts';

const COLOR_COUNT = 6;

/** Gives each account its own color, so its rows stand out while scanning a mixed list. */
export function AccountDot({ email }: { email: string | null }) {
  const { data: accounts } = useSuspenseQuery(accountsQuery);
  const position = email ? accounts.indexOf(email) : -1;
  const color = position < 0 ? 'var(--muted-foreground)' : `var(--account-${(position % COLOR_COUNT) + 1})`;

  return <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />;
}
