import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { findComposeBodies, findConversations, readThreadId } from './adapter';

import { watchElements } from './watch';

const draft = '<div role="dialog"><div role="textbox" contenteditable="true"></div></div>';
let stop: (() => void) | undefined;

beforeEach(() => {
  document.body.innerHTML = '';
});

afterEach(() => stop?.());

test('mounts once per draft and cleans up when the draft closes', async () => {
  const unmount = vi.fn();
  const mount = vi.fn(() => unmount);

  stop = watchElements({ find: findComposeBodies, mount });
  document.body.innerHTML = draft;
  await vi.waitFor(() => expect(mount).toHaveBeenCalledOnce());

  document.body.append(document.createElement('p'));
  await new Promise((resolve) => setTimeout(resolve, 250));
  expect(mount).toHaveBeenCalledOnce();

  document.body.innerHTML = '';
  await vi.waitFor(() => expect(unmount).toHaveBeenCalledOnce());
});

test('tries again when the toolbar loads after the draft', async () => {
  const mount = vi.fn<() => (() => void) | null>().mockReturnValueOnce(null).mockReturnValue(vi.fn());

  document.body.innerHTML = draft;
  stop = watchElements({ find: findComposeBodies, mount });
  expect(mount).toHaveBeenCalledOnce();

  document.body.append(document.createElement('p'));
  await vi.waitFor(() => expect(mount).toHaveBeenCalledTimes(2));
});

test('mounts again when Gmail reuses an element for something else', async () => {
  const unmount = vi.fn();
  const mount = vi.fn(() => unmount);

  document.body.innerHTML = '<h2 data-legacy-thread-id="a1">First</h2>';
  stop = watchElements({ find: findConversations, getKey: readThreadId, mount });

  const subject = document.querySelector('h2');

  subject?.setAttribute('data-legacy-thread-id', 'b2');
  subject?.replaceChildren('Second');

  await vi.waitFor(() => expect(mount).toHaveBeenCalledTimes(2));
  expect(unmount).toHaveBeenCalledOnce();
});
