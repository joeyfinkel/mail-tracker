import type { Tracker } from '../../../../queries/trackers';
import { TrackerRow } from './tracker-row';

export function TrackerTable({ trackers }: { trackers: Tracker[] }) {
  return (
    // On phones the account and date move below the subject, so opens and clicks stay in view.
    <table className="w-full text-left text-sm max-sm:block">
      <thead className="border-b text-xs text-muted-foreground max-sm:block">
        <tr className="max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_3rem_3rem_2rem] max-sm:gap-x-2 max-sm:px-4">
          <th className="px-5 py-3 font-medium max-sm:px-0">Email</th>
          <th className="px-5 py-3 font-medium max-sm:sr-only">Account</th>
          <th className="px-5 py-3 text-right font-medium max-sm:px-0">Opens</th>
          <th className="px-5 py-3 text-right font-medium max-sm:px-0">Clicks</th>
          <th className="px-5 py-3 text-right font-medium max-sm:sr-only">Created</th>
          <th className="py-3 pr-5 max-sm:p-0">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y max-sm:block">
        {trackers.map((tracker) => (
          <TrackerRow key={tracker.id} tracker={tracker} />
        ))}
      </tbody>
    </table>
  );
}
