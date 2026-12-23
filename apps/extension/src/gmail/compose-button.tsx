import { Button } from '@inkling/ui/button';
import { LogoMark } from '@inkling/ui/logo-mark';
import { useState } from 'react';

import { hasTrackerPixel, insertTrackerPixel, readAccountEmail, readCompose, readLinks, replaceLinks } from '@/src/gmail/adapter';
import { sendExtensionRequest } from '@/src/lib/runtime';

export function ComposeButton({ body }: { body: HTMLElement }) {
  const [isTracked, setIsTracked] = useState(() => hasTrackerPixel(body));
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string>();
  const label = isTracked ? 'This email is tracked' : 'Track this email';

  async function trackEmail() {
    const compose = readCompose(body);

    if (compose.recipientEmails.length === 0) {
      setError('Add at least one recipient first.');

      return;
    }

    setError(undefined);
    setIsCreating(true);

    try {
      const response = await sendExtensionRequest({
        type: 'create-tracker',
        ...compose,
        links: readLinks(body),
        senderEmail: readAccountEmail(),
      });

      if (!response.ok) {
        setError(response.error);
      } else if ('tracker' in response) {
        replaceLinks(body, response.tracker.links);
        insertTrackerPixel(body, response.tracker.pixelUrl);
        setIsTracked(true);
      }
    } catch {
      // Chrome cuts off tabs that were open while the extension was updated.
      setError('Refresh Gmail to keep using Inkling.');
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <span className="compose-button">
      <Button
        aria-label={label}
        data-tracked={isTracked}
        disabled={isCreating || isTracked}
        onClick={() => void trackEmail()}
        size="icon"
        title={label}
        variant="ghost"
      >
        <LogoMark height={20} isFilled={isTracked} width={20} />
      </Button>
      {error ? (
        <span className="compose-button__error" role="alert">
          {error}
        </span>
      ) : null}
    </span>
  );
}
