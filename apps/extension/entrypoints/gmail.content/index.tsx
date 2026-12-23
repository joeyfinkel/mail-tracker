import {
  findComposeBodies,
  findConversations,
  placeBelowSubject,
  placeBesideSend,
  readAccountEmail,
  readThreadId,
} from '@/src/gmail/adapter';
import { ComposeButton } from '@/src/gmail/compose-button';
import { ConversationStatus } from '@/src/gmail/conversation-status';
import { mountInGmail } from '@/src/gmail/mount';
import { watchElements } from '@/src/gmail/watch';
import { ExtensionQueryProvider } from '@/src/providers/query';
import '@/src/styles/base.css';
import './style.css';

export default defineContentScript({
  matches: ['https://mail.google.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main(ctx) {
    const stopComposes = watchElements({
      find: findComposeBodies,
      mount(body) {
        const cell = document.createElement('td');

        // After an extension update this script lives on in open tabs but can no longer load anything. Checking also stops it.
        if (ctx.isInvalid || !placeBesideSend(body, cell)) {
          return null;
        }

        return mountInGmail(ctx, { anchor: cell, content: <ComposeButton body={body} />, name: 'inkling-compose' });
      },
    });
    const stopConversations = watchElements({
      find: findConversations,
      getKey: readThreadId,
      mount(subject) {
        const account = readAccountEmail();
        const threadId = readThreadId(subject);

        if (ctx.isInvalid || !account || !threadId) {
          return null;
        }

        const anchor = document.createElement('div');

        placeBelowSubject(subject, anchor);

        return mountInGmail(ctx, {
          anchor,
          content: (
            <ExtensionQueryProvider>
              <ConversationStatus account={account} threadId={threadId} />
            </ExtensionQueryProvider>
          ),
          name: 'inkling-conversation',
        });
      },
    });

    ctx.onInvalidated(() => {
      stopComposes();
      stopConversations();
    });
  },
});
