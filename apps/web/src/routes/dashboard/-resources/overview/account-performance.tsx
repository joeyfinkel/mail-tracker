import type { Overview } from '../../../../queries/trackers';
import { AccountBadge } from '../../-components/account-badge';
import { formatDuration, formatRate } from '../../-utils/format';

export function AccountPerformance({ accounts }: { accounts: Overview['accounts'] }) {
  return (
    <section aria-label="Performance by account" className="relative overflow-x-auto rounded-xl border bg-background">
      <table className="w-full text-left text-sm">
        <thead className="border-b text-xs text-muted-foreground">
          <tr>
            <th className="px-5 py-3 font-medium">Account</th>
            <th className="px-5 py-3 text-right font-medium">Tracked</th>
            <th className="px-5 py-3 text-right font-medium">Open rate</th>
            <th className="px-5 py-3 text-right font-medium">Click rate</th>
            <th className="px-5 py-3 text-right font-medium">First open</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {accounts.map((account) => (
            <tr key={account.email}>
              <td className="max-w-56 px-5 py-3">
                <AccountBadge email={account.email} />
              </td>
              <td className="px-5 py-3 text-right font-semibold tabular-nums">{account.trackedCount}</td>
              <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatRate(account.openRate)}</td>
              <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatRate(account.clickRate)}</td>
              <td className="px-5 py-3 text-right tabular-nums">{formatDuration(account.medianFirstOpenMs)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
