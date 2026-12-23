import { beforeEach, describe, expect, test } from 'vitest';

import {
  findComposeBodies,
  hasTrackerPixel,
  insertTrackerPixel,
  placeBesideSend,
  readAccountEmail,
  readCompose,
  readLinks,
  replaceLinks,
} from './adapter';

function createDraft(attributes: string) {
  return `
    <div ${attributes}>
      <span email="person@example.com"></span>
      <span data-hovercard-id="person@example.com"></span>
      <input name="subjectbox" value="Quarterly update" />
      <div role="textbox" contenteditable="true">Hello <a data-hovercard-id="quoted@example.com">Quoted</a></div>
      <table><tbody><tr class="btC"><td id="send"><div><div class="aoO" role="button">Send</div></div></td><td id="next"></td></tr></tbody></table>
    </div>
  `;
}

function getBody() {
  const [body] = findComposeBodies();

  if (!body) {
    throw new Error('Expected the fixture to contain a draft.');
  }

  return body;
}

beforeEach(() => {
  document.body.innerHTML = createDraft('role="dialog"');
});

describe('Gmail adapter', () => {
  test('reads recipients and subject without picking up people in the message', () => {
    expect(readCompose(getBody())).toEqual({ recipientEmails: ['person@example.com'], subject: 'Quarterly update' });
  });

  test('knows the conversation of an inline reply, but not of a separate draft window', () => {
    const conversation = '<h2 data-legacy-thread-id="18c2f">Update</h2>';

    document.body.innerHTML = `<main>${conversation}${createDraft('class="M9"')}</main>`;
    expect(readCompose(getBody()).threadId).toBe('18c2f');

    document.body.innerHTML = `<main>${conversation}</main>${createDraft('role="dialog"')}`;
    expect(readCompose(getBody()).threadId).toBeUndefined();
  });

  test('reads the account from the account button, or else from the end of the title', () => {
    document.title = 'Ask maya@example.com - me@example.com - Example Mail';

    expect(readAccountEmail()).toBe('me@example.com');

    document.body.innerHTML =
      '<a href="https://accounts.google.com/SignOutOptions?hl=en" aria-label="Google Account: Me  \n(work@example.com)"></a>';

    expect(readAccountEmail()).toBe('work@example.com');

    document.body.innerHTML = '';
    document.title = 'Gmail';

    expect(readAccountEmail()).toBeUndefined();
  });

  test('finds new messages and inline replies', () => {
    document.body.innerHTML = createDraft('role="dialog"') + createDraft('class="M9"');

    expect(findComposeBodies()).toHaveLength(2);
  });

  test("ignores Gmail's AI prompt in the same draft", () => {
    const prompt = document.createElement('div');

    prompt.setAttribute('role', 'textbox');
    prompt.setAttribute('contenteditable', 'true');
    getBody().before(prompt);

    expect(findComposeBodies()).toEqual([]);

    const message = prompt.nextElementSibling;

    message?.setAttribute('g_editable', 'true');

    expect(findComposeBodies()).toEqual([message]);
  });

  test('ignores markup it does not recognize', () => {
    document.body.innerHTML = '<main><div role="textbox" contenteditable="true"></div></main>';

    expect(findComposeBodies()).toEqual([]);
  });

  test('places an element right after Send', () => {
    const element = document.createElement('td');

    expect(placeBesideSend(getBody(), element)).toBe(true);
    expect(element.previousElementSibling?.id).toBe('send');
    expect(element.nextElementSibling?.id).toBe('next');
  });

  test('places nothing when the toolbar is missing', () => {
    document.querySelector('.btC')?.remove();

    expect(placeBesideSend(getBody(), document.createElement('td'))).toBe(false);
  });

  test('inserts an invisible pixel and recognizes a tracked draft', () => {
    const body = getBody();

    expect(hasTrackerPixel(body)).toBe(false);

    insertTrackerPixel(body, 'https://tracker.example/t/123/pixel.gif');

    expect(body.querySelector('img')).toMatchObject({ alt: '', height: 1, src: 'https://tracker.example/t/123/pixel.gif', width: 1 });
    expect(hasTrackerPixel(body)).toBe(true);
  });

  test('recognizes a pixel that Gmail rewrote in a reopened draft', () => {
    const body = getBody();

    body.innerHTML = '<img src="https://ci3.googleusercontent.com/meips/abc#https://tracker.example/t/123/pixel.gif">';

    expect(hasTrackerPixel(body)).toBe(true);
  });

  test('tracks only links that would not look like phishing or belong to someone else', () => {
    const body = getBody();

    body.innerHTML = `
      <a id="text" href="https://example.com/a">the proposal</a>
      <a href="https://example.com/a">the same page</a>
      <a href="https://example.com/b">https://example.com/b</a>
      <a href="https://example.com/c">example.com/c</a>
      <a href="mailto:maya@example.com">Maya</a>
      <a href="https://example.com/${'x'.repeat(2048)}">too long</a>
      <div class="gmail_quote"><a href="https://example.com/d">quoted</a></div>
    `;

    expect(readLinks(body)).toEqual(['https://example.com/a']);

    replaceLinks(body, [{ trackedUrl: 'https://tracker.example/t/1/click', url: 'https://example.com/a' }]);

    expect(Array.from(body.querySelectorAll('a'), (link) => link.href).filter((href) => href.includes('tracker.example'))).toHaveLength(2);
    expect(body.querySelector('a#text')?.textContent).toBe('the proposal');
  });
});
