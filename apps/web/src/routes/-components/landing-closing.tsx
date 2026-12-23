import { InkDrop } from './ink-drop';
import { LandingActions } from './landing-actions';
import { LegalLinks } from './legal-links';

export function LandingClosing() {
  return (
    <footer className="bg-ink px-5 pt-20 pb-10 text-center text-white md:pt-28">
      <InkDrop className="mx-auto h-16 text-drop" />
      <h2 className="mx-auto mt-8 max-w-2xl text-balance text-4xl leading-tight font-extrabold tracking-[-0.03em] sm:text-5xl">
        Stop wondering if they read it
      </h2>
      <LandingActions className="mt-8" />
      <p className="mt-20 mb-3 text-sm text-white/70">The people and emails on this page are examples.</p>
      <LegalLinks />
    </footer>
  );
}
