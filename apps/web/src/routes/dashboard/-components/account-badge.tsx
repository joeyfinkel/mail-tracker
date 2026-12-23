import { AccountDot } from './account-dot';

/** Names the Gmail account that something comes from. */
export function AccountBadge({ email }: { email: string | null }) {
  return (
    <span
      className="inline-flex max-w-full items-center gap-2 rounded-full border bg-background py-1 pr-2.5 pl-2 text-xs font-medium"
      title={email ?? 'This email was tracked before Inkling recorded the account'}
    >
      <AccountDot email={email} />
      <span className="sr-only">Account: </span>
      <span className="truncate">{email ?? 'Unknown account'}</span>
    </span>
  );
}
