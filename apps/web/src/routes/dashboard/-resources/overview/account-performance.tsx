import type { Overview } from '../../../../queries/trackers';
import { AccountBadge } from '../../-components/account-badge';
import { formatDuration, formatRate } from '../../-utils/format';

export function AccountPerformance({ accounts }: { accounts: Overview['accounts'] }) {
  return (
    <section aria-label="Performance by account" className="relative overflow-x-auto rounded-xl border bg-background">
      {/* On phones the account gets its own line above its numbers. */}
      <table className="w-full text-left text-sm max-sm:block">
        <thead className="border-b text-xs text-muted-foreground max-sm:block">
          <tr className="max-sm:grid max-sm:grid-cols-4 max-sm:px-4">
            <th className="px-5 py-3 font-medium max-sm:sr-only">Account</th>
            <th className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left font-medium">Tracked</th>
            <th className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left font-medium">Open rate</th>
            <th className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left font-medium">Click rate</th>
            <th className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left font-medium">First open</th>
          </tr>
        </thead>
        <tbody className="divide-y max-sm:block">
          {accounts.map((account) => (
            <tr className="max-sm:grid max-sm:grid-cols-4 max-sm:px-4 max-sm:py-1" key={account.email}>
              <td className="max-w-56 px-5 py-3 max-sm:col-span-4 max-sm:max-w-none max-sm:px-0 max-sm:pb-0">
                <AccountBadge email={account.email} />
              </td>
              <td className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left font-semibold tabular-nums">{account.trackedCount}</td>
              <td className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left font-semibold tabular-nums">
                {formatRate(account.openRate)}
              </td>
              <td className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left font-semibold tabular-nums">
                {formatRate(account.clickRate)}
              </td>
              <td className="px-5 py-3 text-right max-sm:px-0 max-sm:text-left tabular-nums">
                {formatDuration(account.medianFirstOpenMs)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
