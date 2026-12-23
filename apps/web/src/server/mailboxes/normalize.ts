import type { messages } from '../db/schema';

import type { GmailMessage } from './gmail';

type NormalizedMessage = Omit<typeof messages.$inferSelect, 'mailboxId' | 'sentAt'> & { sentAt: number };

const HIDDEN_LABELS = ['CHAT', 'DRAFT', 'SPAM', 'TRASH'];
const BULK_LABELS = ['CATEGORY_FORUMS', 'CATEGORY_PROMOTIONS', 'CATEGORY_SOCIAL', 'CATEGORY_UPDATES'];
const automatedSender = /^(no-?reply|do-?not-?reply|notifications?|mailer-daemon|postmaster|bounces?|alerts?)\b/i;
const htmlEntities: Record<string, string> = { '&#39;': "'", '&amp;': '&', '&gt;': '>', '&lt;': '<', '&quot;': '"' };

/** Splits an address header such as `"Chen, Maya" <maya@example.com>, theo@example.com`. */
export function parseAddresses(header: string) {
  const entries = header.match(/(?:"(?:\\.|[^"\\])*"|[^,"])+/g) ?? [];

  return entries.flatMap((entry) => {
    const bracketed = entry.match(/^(.*)<([^<>\s]+@[^<>\s]+)>\s*$/s);
    const email = (bracketed?.[2] ?? entry).trim().toLowerCase();
    const name = bracketed?.[1]
      ?.trim()
      .replace(/^"(.*)"$/s, '$1')
      .replaceAll('\\', '')
      .trim();

    return email.includes('@') ? [{ email, name: name || null }] : [];
  });
}

function decodeSnippet(snippet: string) {
  return snippet.replace(/&(?:#39|amp|gt|lt|quot);/g, (entity) => htmlEntities[entity] ?? entity).trim();
}

/** Converts a Gmail message for storage, or returns null when it should not be kept, such as drafts and spam. */
export function normalizeMessage(message: GmailMessage, mailboxEmail: string): NormalizedMessage | null {
  if (message.labelIds.some((label) => HIDDEN_LABELS.includes(label))) {
    return null;
  }

  const headers = new Map(message.payload.headers.map((header) => [header.name.toLowerCase(), header.value]));
  const [sender] = parseAddresses(headers.get('from') ?? '');
  const to = parseAddresses(headers.get('to') ?? '').map((address) => address.email);
  const cc = parseAddresses(headers.get('cc') ?? '').map((address) => address.email);
  const direction = message.labelIds.includes('SENT') ? 'outbound' : 'inbound';
  const autoSubmitted = headers.get('auto-submitted')?.trim().toLowerCase() ?? 'no';
  const isAutomated =
    headers.has('list-unsubscribe') ||
    headers.has('list-id') ||
    autoSubmitted !== 'no' ||
    /^(auto_reply|bulk|junk|list)$/i.test(headers.get('precedence')?.trim() ?? '') ||
    (direction === 'inbound' &&
      (message.labelIds.some((label) => BULK_LABELS.includes(label)) || automatedSender.test(sender?.email ?? '')));
  // A copy is for information. An address in neither field is usually an alias, so it still counts as direct.
  const isOnlyCopied = cc.includes(mailboxEmail) && !to.includes(mailboxEmail);
  const reachesSomeoneElse = [...to, ...cc].some((email) => email !== mailboxEmail);

  return {
    id: message.id,
    threadId: message.threadId,
    direction,
    fromEmail: sender?.email ?? '',
    fromName: sender?.name ?? null,
    toEmails: to,
    subject: headers.get('subject')?.trim() || null,
    snippet: decodeSnippet(message.snippet) || null,
    sentAt: message.internalDate,
    isAutomated,
    expectsReply: !isAutomated && (direction === 'inbound' ? !isOnlyCopied : reachesSomeoneElse),
  };
}
