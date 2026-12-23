import type { Tracker } from '../../../../queries/trackers';
import { TrackerRow } from './tracker-row';

export function TrackerTable({ trackers }: { trackers: Tracker[] }) {
  return (
    <table className="w-full text-left text-sm">
      <thead className="border-b text-xs text-muted-foreground">
        <tr>
          <th className="px-5 py-3 font-medium">Email</th>
          <th className="px-5 py-3 font-medium">Account</th>
          <th className="px-5 py-3 text-right font-medium">Opens</th>
          <th className="px-5 py-3 text-right font-medium">Clicks</th>
          <th className="px-5 py-3 text-right font-medium">Created</th>
          <th className="py-3 pr-5">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {trackers.map((tracker) => (
          <TrackerRow key={tracker.id} tracker={tracker} />
        ))}
      </tbody>
    </table>
  );
}
