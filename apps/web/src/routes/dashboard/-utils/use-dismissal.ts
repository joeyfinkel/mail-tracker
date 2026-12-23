import { useMutation, useQueryClient } from '@tanstack/react-query';

import { dismiss } from '../../../queries/mailboxes';

type DismissalInput = { mailboxId: string; threadId: string; through: Date };

/** Hides a conversation from every list until a newer message arrives. */
export function useDismissal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (conversation: DismissalInput) => dismiss({ data: conversation }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['mailboxes', 'waiting'] }),
        queryClient.invalidateQueries({ queryKey: ['attention'] }),
      ]),
  });
}
