const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto', style: 'short' });

const units = [
  { name: 'day', seconds: 86_400 },
  { name: 'hour', seconds: 3_600 },
  { name: 'minute', seconds: 60 },
] as const;

export function formatRelativeTime(date: Date, now = new Date()) {
  const seconds = (date.getTime() - now.getTime()) / 1000;
  const unit = units.find((candidate) => Math.abs(seconds) >= candidate.seconds);

  return unit ? relativeTime.format(Math.trunc(seconds / unit.seconds), unit.name) : 'just now';
}
