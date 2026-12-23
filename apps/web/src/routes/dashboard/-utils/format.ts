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
