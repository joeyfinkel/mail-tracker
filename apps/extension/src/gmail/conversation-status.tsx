import { useQuery } from '@tanstack/react-query';

import { formatRelativeTime } from '@inkling/ui/format-relative-time';
import { LogoMark } from '@inkling/ui/logo-mark';
import type { Conversation, ConversationReference } from '@/src/lib/messages';
import { sendExtensionRequest } from '@/src/lib/runtime';
import { conversationQuery } from '@/src/queries/conversation';

function formatCount(count: number, one: string, many: string) {
  return count === 1 ? one : `${count} ${many}`;
}

function describeEngagement({ clicks, lastActivityAt, opens }: NonNullable<Conversation['engagement']>) {
  if (!lastActivityAt) {
    return 'Not opened yet';
  }

  const activity = [
    opens > 0 ? `Opened ${formatCount(opens, 'once', 'times')}` : null,
    clicks > 0 ? `${formatCount(clicks, '1 link click', 'link clicks')}` : null,
  ].filter(Boolean);

  return `${activity.join(', ')} · last ${formatRelativeTime(new Date(lastActivityAt))}`;
}

/** Shows what Inkling knows about the open conversation, and nothing when there is nothing to tell. */
export function ConversationStatus({ account, threadId }: ConversationReference) {
  const { data: conversation } = useQuery(conversationQuery({ account, threadId }));

  if (!conversation?.engagement && !conversation?.waiting) {
    return null;
  }

  const { engagement, waiting } = conversation;
  const page = engagement ? 'trackers' : 'followUps';

  function openDashboard() {
    void sendExtensionRequest({ type: 'open-dashboard', path: `/dashboard/${page}?account=${encodeURIComponent(account)}` });
  }

  return (
    <section aria-label="Inkling" className="conversation-status">
      <LogoMark height={18} isFilled={Boolean(engagement?.lastActivityAt)} width={18} />
      {engagement ? (
        <span className="conversation-status__item" data-active={engagement.lastActivityAt !== null}>
          {describeEngagement(engagement)}
        </span>
      ) : null}
      {waiting ? (
        <span className="conversation-status__item" data-urgent={waiting.who === 'owner'}>
          {waiting.who === 'owner' ? 'Waiting for your reply' : 'Waiting for their reply'} · {formatRelativeTime(new Date(waiting.since))}
        </span>
      ) : null}
      <button className="conversation-status__link" onClick={openDashboard} type="button">
        Open in Inkling
      </button>
    </section>
  );
}
