import { findComposeBodies } from './adapter';

const SETTLE_MS = 150;

/**
 * Calls `mount` once for each open draft and its returned cleanup when the draft closes.
 * `mount` returns null when the draft is not ready, and is tried again after Gmail's next change.
 */
export function watchComposes(mount: (body: HTMLElement) => (() => void) | null) {
  const mounted = new Map<HTMLElement, () => void>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  function sync() {
    timer = undefined;

    for (const [body, unmount] of mounted) {
      if (!body.isConnected) {
        unmount();
        mounted.delete(body);
      }
    }

    for (const body of findComposeBodies()) {
      const unmount = mounted.has(body) ? null : mount(body);

      if (unmount) {
        mounted.set(body, unmount);
      }
    }
  }

  // Gmail changes its page constantly, so wait for a pause instead of scanning on every change.
  const observer = new MutationObserver(() => {
    timer ??= setTimeout(sync, SETTLE_MS);
  });

  observer.observe(document.body, { childList: true, subtree: true });
  sync();

  return () => {
    observer.disconnect();
    clearTimeout(timer);

    for (const unmount of mounted.values()) {
      unmount();
    }

    mounted.clear();
  };
}
