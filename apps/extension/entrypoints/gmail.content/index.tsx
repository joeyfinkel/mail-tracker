import React from 'react';
import ReactDOM from 'react-dom/client';

import { placeBesideSend } from '@/src/gmail/adapter';
import { ComposeButton } from '@/src/gmail/compose-button';
import { watchComposes } from '@/src/gmail/watch';
import '@/src/styles/base.css';
import './style.css';

export default defineContentScript({
  matches: ['https://mail.google.com/*'],
  runAt: 'document_idle',
  cssInjectionMode: 'ui',
  main(ctx) {
    const stop = watchComposes((body) => {
      // After an extension update this script lives on in open tabs but can no longer load anything. Checking also triggers `stop`.
      if (ctx.isInvalid) {
        return null;
      }

      const cell = document.createElement('td');

      if (!placeBesideSend(body, cell)) {
        return null;
      }

      const ui = createShadowRootUi(ctx, {
        name: 'inkling-compose',
        position: 'inline',
        anchor: cell,
        isolateEvents: true,
        onMount(container) {
          const root = ReactDOM.createRoot(container);

          root.render(
            <React.StrictMode>
              <ComposeButton body={body} />
            </React.StrictMode>,
          );

          return root;
        },
        onRemove(root) {
          root?.unmount();
        },
      });

      void ui.then((mountable) => mountable.mount());

      return () => {
        void ui.then((mountable) => mountable.remove());
        cell.remove();
      };
    });

    ctx.onInvalidated(stop);
  },
});
