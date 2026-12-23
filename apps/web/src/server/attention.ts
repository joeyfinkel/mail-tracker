import type { AccountScope } from './account-scope';

import type { Database } from './db/client';

import { readWaiting } from './mailboxes/waiting';

import { readUnopened } from './trackers/read';

const DAY_MS = 24 * 60 * 60 * 1000;
const LIST_SIZE = 8;

// Waiting longer moves something up, but only for two weeks. After that it is not more urgent, just old.
const MAX_AGE_DAYS = 14;

type AttentionItem = {
  account: string | null;
  /** Set when the item is a conversation in a connected mailbox. */
  conversation: { mailboxId: string; threadId: string } | null;
  id: string;
  isUnopened: boolean;
  people: string[];
  since: Date;
  subject: string | null;
  waitingFor: 'others' | 'owner' | null;
};

/** Your own unanswered mail comes first, then people who owe a reply, then emails that were only never opened. */
function getPriority({ isUnopened, since, waitingFor }: AttentionItem, now: Date) {
  const ageDays = Math.min(MAX_AGE_DAYS, (now.getTime() - since.getTime()) / DAY_MS);
  const base = { none: 4, others: 10, owner: 20 }[waitingFor ?? 'none'];

  return base + (isUnopened ? 2 : 0) + ageDays;
}

function getConversationKey(account: string | null, threadId: string) {
  return `${account}/${threadId}`;
}

/** Ranks everything the owner may want to act on. Each conversation appears once, even when several reasons apply. */
export async function readAttention(database: Database, scope: AccountScope, now = new Date()) {
  const [waiting, unopened] = await Promise.all([readWaiting(database, scope, now), readUnopened(database, scope, now)]);
  const unopenedKeys = new Set(
    unopened.flatMap(({ senderEmail, threadId }) => (threadId ? getConversationKey(senderEmail, threadId) : [])),
  );
  const conversations = [...waiting.onOwner.items, ...waiting.onOthers.items].map((item): AttentionItem => {
    const isInbound = item.direction === 'inbound';

    return {
      account: item.mailboxEmail,
      conversation: { mailboxId: item.mailboxId, threadId: item.threadId },
      id: `${item.mailboxId}/${item.threadId}`,
      isUnopened: !isInbound && unopenedKeys.has(getConversationKey(item.mailboxEmail, item.threadId)),
      people: isInbound ? [item.fromName ?? item.fromEmail] : item.toEmails,
      since: item.sentAt,
      subject: item.subject,
      waitingFor: isInbound ? 'owner' : 'others',
    };
  });
  // A known conversation that is not in the lists above was answered or dismissed, so its unopened email no longer matters.
  const strays = unopened
    .filter((tracker) => !tracker.threadId)
    .map(
      (tracker): AttentionItem => ({
        account: tracker.senderEmail,
        conversation: null,
        id: tracker.id,
        isUnopened: true,
        people: tracker.recipientEmails,
        since: tracker.createdAt,
        subject: tracker.subject,
        waitingFor: null,
      }),
    );
  const items = [...conversations, ...strays].sort(
    (left, right) => getPriority(right, now) - getPriority(left, now) || left.since.getTime() - right.since.getTime(),
  );

  return { items: items.slice(0, LIST_SIZE), total: waiting.onOwner.total + waiting.onOthers.total + strays.length };
}
