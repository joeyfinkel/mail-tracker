import React from 'react';
import ReactDOM from 'react-dom/client';

type MountOptions = { anchor: HTMLElement; content: React.ReactNode; name: string };

/** Renders content inside an anchor that is already in Gmail's page, apart from Gmail's styles. Returns the cleanup. */
export function mountInGmail(ctx: Parameters<typeof createShadowRootUi>[0], { anchor, content, name }: MountOptions) {
  const ui = createShadowRootUi(ctx, {
    name,
    position: 'inline',
    anchor,
    isolateEvents: true,
    onMount(container) {
      const root = ReactDOM.createRoot(container);

      root.render(<React.StrictMode>{content}</React.StrictMode>);

      return root;
    },
    onRemove(root) {
      root?.unmount();
    },
  });

  void ui.then((mountable) => mountable.mount());

  return () => {
    void ui.then((mountable) => mountable.remove());
    anchor.remove();
  };
}
