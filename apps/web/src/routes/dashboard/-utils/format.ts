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

export function formatDuration(milliseconds: number | null) {
  if (milliseconds === null) {
    return '—';
  }

  const minutes = Math.round(milliseconds / 60_000);

  if (minutes < 1) {
    return '<1m';
  }

  if (minutes < 60) {
    return `${minutes}m`;
  }

  if (minutes < 60 * 24) {
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  }

  return `${Math.floor(minutes / (60 * 24))}d ${Math.floor((minutes % (60 * 24)) / 60)}h`;
}

export function formatRate(rate: number | null) {
  return rate === null ? '—' : `${Math.round(rate * 100)}%`;
}

export function formatRecipients(emails: string[]) {
  const [first = 'No recipient', ...others] = emails;

  return others.length > 0 ? `${first} +${others.length}` : first;
}
