import { Logo } from '@inkling/ui/logo';
import { Link } from '@tanstack/react-router';

import { appLabel } from '../../app-label';
import { LegalLinks } from './legal-links';

type LegalPageProps = {
  children: React.ReactNode;
  summary: string;
  title: string;
  updated: string;
};

export function LegalPage({ children, summary, title, updated }: LegalPageProps) {
  return (
    <div className="bg-white text-ink">
      <header className="bg-ink px-5 pb-14 text-white md:pb-20">
        <div className="mx-auto max-w-3xl">
          <Link className="inline-flex items-center gap-2 py-5 text-xl font-bold tracking-tight text-white no-underline" to="/">
            <Logo className="size-10" label={appLabel} />
            Inkling
          </Link>
          <h1 className="mt-8 text-4xl leading-tight font-extrabold tracking-[-0.03em] sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">{summary}</p>
          <p className="mt-5 text-sm text-white/70">Last updated {updated}</p>
        </div>
      </header>
      <main className="px-5 py-14 md:py-20">
        <div className="prose prose-slate mx-auto max-w-3xl prose-headings:tracking-tight prose-headings:text-ink prose-a:text-ink">
          {children}
        </div>
      </main>
      <footer className="bg-ink px-5 py-10">
        <LegalLinks />
      </footer>
    </div>
  );
}
