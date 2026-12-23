import type { TrackedLink } from '@/src/lib/messages';

/*
 * Gmail has no public page API, so every assumption about its markup lives in this file.
 * Class names are Gmail's own and do not change with the display language.
 */
const COMPOSE_BODY = '[role="textbox"][contenteditable="true"]';
const MESSAGE_BODY = '[g_editable="true"]';
const COMPOSE_CONTAINER = '.M9, [role="dialog"]';
const SEND_BUTTON = '.aoO';
const TOOLBAR_ROW = '.btC';
const ACCOUNT_BUTTON = 'a[href*="accounts.google.com/SignOutOptions"]';
const CONVERSATION_SUBJECT = 'h2[data-legacy-thread-id]';
const CONVERSATION_HEADER = '.ha';
const QUOTED_MESSAGE = '.gmail_quote';
// The server accepts no more than this for one email.
const MAX_LINKS = 20;
const MAX_LINK_LENGTH = 2048;
const EMAIL = /[^\s()<>:]+@[^\s()<>:]+\.[^\s()<>:]+/g;

function readEmail(element: Element) {
  return element.getAttribute('email') ?? element.getAttribute('data-hovercard-id');
}

/**
 * Finds the message body of every open draft, including inline replies.
 * A draft can hold other text boxes, such as Gmail's AI prompt, so each draft yields at most one body.
 */
export function findComposeBodies(root: ParentNode = document) {
  const drafts = new Map<Element, HTMLElement[]>();

  for (const textbox of root.querySelectorAll<HTMLElement>(COMPOSE_BODY)) {
    const container = textbox.closest(COMPOSE_CONTAINER);

    if (container) {
      drafts.set(container, [...(drafts.get(container) ?? []), textbox]);
    }
  }

  return Array.from(drafts.values()).flatMap((textboxes) => {
    const body = textboxes.find((textbox) => textbox.matches(MESSAGE_BODY)) ?? (textboxes.length === 1 ? textboxes[0] : undefined);

    // With several unmarked boxes there is no safe choice, and a pixel in the wrong one would never be sent.
    return body ? [body] : [];
  });
}

/** Finds which Gmail account this tab shows. Draft windows have no account button, but every title ends with the address. */
export function readAccountEmail() {
  const label = document.querySelector(ACCOUNT_BUTTON)?.getAttribute('aria-label') ?? '';

  // A subject in the title can contain an address too, so only the last one is the account.
  return (label.match(EMAIL) ?? document.title.match(EMAIL))?.at(-1);
}

/** Finds the subject line of every conversation Gmail has open. It can keep earlier ones hidden in the page. */
export function findConversations(root: ParentNode = document) {
  return Array.from(root.querySelectorAll<HTMLElement>(CONVERSATION_SUBJECT)).filter(readThreadId);
}

export function readThreadId(subject: HTMLElement) {
  return subject.dataset.legacyThreadId;
}

/** Finds the conversation an inline reply belongs to. Separate draft windows can float above an unrelated conversation. */
function readReplyThreadId(body: HTMLElement) {
  if (body.closest('[role="dialog"]')) {
    return undefined;
  }

  for (let element = body.parentElement; element; element = element.parentElement) {
    const [subject] = findConversations(element);

    if (subject) {
      return readThreadId(subject);
    }
  }

  return undefined;
}

export function placeBelowSubject(subject: HTMLElement, element: HTMLElement) {
  (subject.closest(CONVERSATION_HEADER) ?? subject).after(element);
}

/** Reads the draft when it is needed, because recipients and subject change while the owner writes. */
export function readCompose(body: HTMLElement) {
  const container = body.closest(COMPOSE_CONTAINER);
  const fields = Array.from(container?.querySelectorAll('[email], [data-hovercard-id]') ?? []).filter((field) => !body.contains(field));
  const emails = fields.map(readEmail).filter((email): email is string => Boolean(email?.includes('@')));
  const subject = container?.querySelector<HTMLInputElement>('input[name="subjectbox"]')?.value;

  return { recipientEmails: Array.from(new Set(emails)), subject: subject || undefined, threadId: readReplyThreadId(body) };
}

/** Adds an element to the draft's toolbar beside Send, or returns false when the toolbar has not loaded or is unknown. */
export function placeBesideSend(body: HTMLElement, element: HTMLElement) {
  const sendButton = body.closest(COMPOSE_CONTAINER)?.querySelector(SEND_BUTTON);
  const sendCell = sendButton?.closest(`${TOOLBAR_ROW} > *`);

  if (!sendCell) {
    return false;
  }

  sendCell.after(element);

  return true;
}

function looksLikeAddress(text: string) {
  return /^(https?:\/\/|www\.)|^[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(text.trim());
}

/**
 * Finds the links in a draft that can be tracked. A link whose text is itself an address stays as it is: when it leads
 * somewhere else, email providers treat the message as phishing.
 */
function findTrackableLinks(body: HTMLElement) {
  return Array.from(body.querySelectorAll<HTMLAnchorElement>('a[href]')).filter(
    (link) =>
      /^https?:$/.test(link.protocol) &&
      link.href.length <= MAX_LINK_LENGTH &&
      !link.closest(QUOTED_MESSAGE) &&
      !looksLikeAddress(link.textContent ?? ''),
  );
}

export function readLinks(body: HTMLElement) {
  return Array.from(new Set(findTrackableLinks(body).map((link) => link.href))).slice(0, MAX_LINKS);
}

export function replaceLinks(body: HTMLElement, trackedLinks: TrackedLink[]) {
  const trackedUrls = new Map(trackedLinks.map(({ trackedUrl, url }) => [url, trackedUrl]));

  for (const link of findTrackableLinks(body)) {
    link.href = trackedUrls.get(link.href) ?? link.href;
  }
}

export function hasTrackerPixel(body: HTMLElement) {
  // Gmail can wrap the address in its own image proxy when a saved draft is reopened, so match only its end.
  return body.querySelector('img[data-inkling], img[src$="/pixel.gif"]') !== null;
}

export function insertTrackerPixel(body: HTMLElement, pixelUrl: string) {
  const pixel = document.createElement('img');

  pixel.alt = '';
  pixel.dataset.inkling = 'true';
  pixel.height = 1;
  pixel.src = pixelUrl;
  pixel.width = 1;
  pixel.style.cssText = 'display:block;height:1px;width:1px;';
  body.append(pixel);
  body.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertHTML' }));
}
