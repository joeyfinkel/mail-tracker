import { Logo } from '@inkling/ui/logo';

import { appLabel } from '../../app-label';
import type { LoginErrorReason } from '../-utils/login-error';
import { EnvelopeEdge } from './envelope-edge';
import { LandingActions } from './landing-actions';
import { LoginError } from './login-error';
import { SentEmails } from './sent-emails';

export function LandingHero({ error }: { error: LoginErrorReason | undefined }) {
  return (
    <header className="relative overflow-hidden bg-ink text-white">
      <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <p className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <Logo className="size-10" label={appLabel} />
          Inkling
        </p>
        <a className="rounded-md px-3 py-2.5 text-base font-semibold text-white no-underline hover:bg-white/10" href="/api/auth/google">
          Sign in
        </a>
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-5 pt-10 text-center sm:pt-16">
        <h1 className="text-balance text-[clamp(2.5rem,7vw,4.5rem)] leading-[1.03] font-extrabold tracking-[-0.04em]">
          Know when your email gets opened
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-white/80">
          Inkling tells you when someone reads what you sent, and who still owes a reply. It works inside Gmail, across all your accounts.
        </p>
        {error ? <LoginError reason={error} /> : null}
        <LandingActions className="mt-8" />
      </div>

      <SentEmails />
      <EnvelopeEdge className="absolute inset-x-0 -bottom-px z-20 text-drop" />
    </header>
  );
}
