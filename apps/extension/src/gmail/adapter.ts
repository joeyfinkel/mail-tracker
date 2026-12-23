/*
 * Gmail has no public page API, so every assumption about its markup lives in this file.
 * Class names are Gmail's own and do not change with the display language.
 */
const COMPOSE_BODY = '[role="textbox"][contenteditable="true"]';
const COMPOSE_CONTAINER = '.M9, [role="dialog"]';
const SEND_BUTTON = '.aoO';
const TOOLBAR_ROW = '.btC';

function readEmail(element: Element) {
  return element.getAttribute('email') ?? element.getAttribute('data-hovercard-id');
}

/** Finds the editable body of every open draft, including inline replies. */
export function findComposeBodies(root: ParentNode = document) {
  return Array.from(root.querySelectorAll<HTMLElement>(COMPOSE_BODY)).filter((body) => body.closest(COMPOSE_CONTAINER));
}

/** Reads the draft when it is needed, because recipients and subject change while the owner writes. */
export function readCompose(body: HTMLElement) {
  const container = body.closest(COMPOSE_CONTAINER);
  const fields = Array.from(container?.querySelectorAll('[email], [data-hovercard-id]') ?? []).filter((field) => !body.contains(field));
  const emails = fields.map(readEmail).filter((email): email is string => Boolean(email?.includes('@')));
  const subject = container?.querySelector<HTMLInputElement>('input[name="subjectbox"]')?.value;

  return { recipientEmails: Array.from(new Set(emails)), subject: subject || undefined };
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

export function hasTrackerPixel(body: HTMLElement) {
  // Gmail can wrap the address in its own image proxy when a saved draft is reopened, so match only its end.
  return body.querySelector('img[data-mail-tracker], img[src$="/pixel.gif"]') !== null;
}

export function insertTrackerPixel(body: HTMLElement, pixelUrl: string) {
  const pixel = document.createElement('img');

  pixel.alt = '';
  pixel.dataset.mailTracker = 'true';
  pixel.height = 1;
  pixel.src = pixelUrl;
  pixel.width = 1;
  pixel.style.cssText = 'display:block;height:1px;width:1px;';
  body.append(pixel);
  body.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertHTML' }));
}
