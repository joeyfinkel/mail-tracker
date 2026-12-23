import { queryOptions } from '@tanstack/react-query';

import type { ConversationReference } from '@/src/lib/messages';

import { sendExtensionRequest } from '@/src/lib/runtime';

const REFRESH_MS = 60_000;

export function conversationQuery(reference: ConversationReference) {
  return queryOptions({
    queryKey: ['conversation', reference],
    queryFn: async () => {
      const response = await sendExtensionRequest({ type: 'get-conversation', ...reference });

      return response.ok && 'conversation' in response ? response.conversation : null;
    },
    refetchInterval: REFRESH_MS,
  });
}
