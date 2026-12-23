import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { findComposeBodies } from './adapter';
import { ComposeButton } from './compose-button';

const { sendExtensionRequest } = vi.hoisted(() => ({ sendExtensionRequest: vi.fn() }));

vi.mock('@/src/lib/runtime', () => ({ sendExtensionRequest }));

function renderDraft(recipient = '<span email="maya@example.com"></span>') {
  document.body.innerHTML = `<div role="dialog">${recipient}<div role="textbox" contenteditable="true"></div></div>`;

  const [body] = findComposeBodies();

  if (!body) {
    throw new Error('Expected the fixture to contain a draft.');
  }

  render(<ComposeButton body={body} />);

  return body;
}

beforeEach(() => {
  document.title = 'Inbox - me@example.com - Gmail';
  sendExtensionRequest.mockReset();
});

afterEach(cleanup);

test('tracks its own draft and then shows that it is tracked', async () => {
  const pixelUrl = 'https://mail.example.com/t/a/pixel.gif';

  sendExtensionRequest.mockResolvedValue({ ok: true, tracker: { pixelUrl, trackerId: '1' } });

  const body = renderDraft();

  fireEvent.click(screen.getByRole('button', { name: 'Track this email' }));

  expect((await screen.findByRole<HTMLButtonElement>('button', { name: 'This email is tracked' })).disabled).toBe(true);
  expect(body.querySelector('img')?.src).toBe(pixelUrl);
  expect(sendExtensionRequest).toHaveBeenCalledWith({
    type: 'create-tracker',
    recipientEmails: ['maya@example.com'],
    senderEmail: 'me@example.com',
    subject: undefined,
  });
});

test('asks for a recipient before creating anything', () => {
  renderDraft('');
  fireEvent.click(screen.getByRole('button', { name: 'Track this email' }));

  expect(screen.getByRole('alert').textContent).toBe('Add at least one recipient first.');
  expect(sendExtensionRequest).not.toHaveBeenCalled();
});

test('explains how to recover after the extension was updated', async () => {
  sendExtensionRequest.mockRejectedValue(new Error('Extension context invalidated.'));
  renderDraft();
  fireEvent.click(screen.getByRole('button', { name: 'Track this email' }));

  expect((await screen.findByRole('alert')).textContent).toContain('Refresh Gmail');
});
