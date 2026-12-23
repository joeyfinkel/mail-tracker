import { formatRelativeTime } from '@inkling/ui/format-relative-time';

export function RelativeTime({ date }: { date: Date }) {
  return (
    // The server and browser can render on either side of a minute boundary.
    <time className="shrink-0 text-xs text-muted-foreground" dateTime={date.toISOString()} suppressHydrationWarning>
      {formatRelativeTime(date)}
    </time>
  );
}
