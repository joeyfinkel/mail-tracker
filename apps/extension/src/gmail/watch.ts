const SETTLE_MS = 150;

type WatchOptions = {
  find: () => HTMLElement[];
  /** Gmail can reuse an element for something else. A new key replaces what was mounted for the old one. */
  getKey?: (element: HTMLElement) => unknown;
  /** Returns its cleanup, or null when the element is not ready. It is then tried again after Gmail's next change. */
  mount: (element: HTMLElement) => (() => void) | null;
};

/** Calls `mount` once for each element that `find` returns, and its cleanup when the element goes away. */
export function watchElements({ find, getKey = (element) => element, mount }: WatchOptions) {
  const mounted = new Map<HTMLElement, { key: unknown; unmount: () => void }>();
  let timer: ReturnType<typeof setTimeout> | undefined;

  function sync() {
    timer = undefined;

    for (const [element, { key, unmount }] of mounted) {
      if (!element.isConnected || getKey(element) !== key) {
        unmount();
        mounted.delete(element);
      }
    }

    for (const element of find()) {
      const unmount = mounted.has(element) ? null : mount(element);

      if (unmount) {
        mounted.set(element, { key: getKey(element), unmount });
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

    for (const { unmount } of mounted.values()) {
      unmount();
    }

    mounted.clear();
  };
}
