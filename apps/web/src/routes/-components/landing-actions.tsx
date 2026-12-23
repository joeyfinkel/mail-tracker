import { Button } from '@inkling/ui/button';
import { cn } from '@inkling/ui/utils';
import { useEffect, useState } from 'react';

import { detectBrowser, type SupportedBrowser } from '../-utils/browser';

/** The extension is only offered once its store page is configured. */
function getExtension(browser: SupportedBrowser) {
  if (browser === 'firefox') {
    return { href: import.meta.env.VITE_FIREFOX_EXTENSION_URL, label: 'Add to Firefox' };
  }

  return { href: import.meta.env.VITE_CHROME_EXTENSION_URL, label: browser === 'chrome' ? 'Add to Chrome' : 'Get the browser extension' };
}

/** Sign-in and download buttons for the dark parts of the landing page. */
export function LandingActions({ className }: { className?: string }) {
  const [browser, setBrowser] = useState<SupportedBrowser>('other');
  const extension = getExtension(browser);

  useEffect(() => {
    setBrowser(detectBrowser(window.navigator.userAgent));
  }, []);

  return (
    <div
      className={cn(
        'flex flex-wrap justify-center gap-3 [--background:transparent] [--border:var(--drop)] [--foreground:white] [--primary-foreground:var(--ink)] [--primary:white]',
        className,
      )}
    >
      <Button className="h-13! px-8! text-base!" render={<a href="/api/auth/google">Continue with Google</a>}>
        Continue with Google
      </Button>
      {extension.href ? (
        <Button className="h-13! px-8! text-base!" render={<a href={extension.href}>{extension.label}</a>} variant="outline">
          {extension.label}
        </Button>
      ) : null}
    </div>
  );
}
